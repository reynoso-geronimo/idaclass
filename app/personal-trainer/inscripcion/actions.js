"use server";

import { randomUUID } from "crypto";
import { headers } from "next/headers";
import { z } from "zod";
import Inscripcion from "@/models/Inscripcion";
import { permitirConexion } from "@/lib/limites";
import { createNavePaymentRequest } from "@/lib/nave";
import { registrarError } from "@/lib/registro";
import { usuarioSesion } from "@/lib/sesion";
import { SEDES } from "../_components/datos";
import { calcular } from "../_components/precios";

const CURSO = "Personal Trainer";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
// Inscripciones nuevas por conexión: amplio, porque detrás de un wifi compartido hay muchas personas (lib/limites.js).
const CUPO = { max: 30, ventanaMs: 10 * 60 * 1000 };
// Sin pago ni comprobante todavía: el mismo envío del formulario la puede actualizar.
const ABIERTA = ["pendiente_pago", "pago_no_iniciado"];

const digitos = (s) => s.replace(/\D/g, "");

const esquema = z.object({
  sede: z.string().min(1),
  nombre: z.string().trim().min(2, "Ingresá tu nombre").max(100),
  apellido: z.string().trim().min(2, "Ingresá tu apellido").max(100),
  email: z.string().trim().toLowerCase().email("Ingresá un email válido").max(190),
  // Se aceptan espacios, guiones, paréntesis y un + inicial, pero lo que vale es el número: de 10 a 15 dígitos
  // (con código de área). Se guarda normalizado: solo dígitos, con el + si lo tenía.
  telefono: z
    .string()
    .trim()
    .max(40)
    .refine((v) => /^\+?[\d\s().-]+$/.test(v) && digitos(v).length >= 10 && digitos(v).length <= 15, "Ingresá tu WhatsApp con código de área (ej.: 11 2345 6789)")
    .transform((v) => (v.startsWith("+") ? "+" : "") + digitos(v)),
  // DNI: 7 u 8 números; los puntos y espacios se sacan antes de guardarlo y de mandarlo a Nave.
  dni: z
    .string()
    .trim()
    .max(20)
    .refine((v) => /^[\d\s.-]+$/.test(v) && /^\d{7,8}$/.test(digitos(v)), "Ingresá tu DNI: 7 u 8 números")
    .transform(digitos),
  medio: z.enum(["transferencia", "tarjeta"]),
  plan: z.enum(["cuotas", "unico"]),
  // Lo que la pantalla le mostró a la persona como "Hoy pagás". No se cobra: solo se compara.
  hoyMostrado: z.coerce.number().int().nonnegative(),
  // Identificador de este envío del formulario (lo genera el navegador). Es único en la base: si la respuesta se
  // pierde y el formulario se envía otra vez, se encuentra la misma inscripción en vez de crear otra.
  envio: z.string().regex(UUID),
});

const fallo = (contexto, error, texto, extra) => ({ ok: false, error: `${texto} (Ref. ${registrarError(contexto, error, extra)})` });

const mismoPedido = (fila, valores) =>
  ["sede_id", "nombre", "apellido", "email", "telefono", "dni", "medio", "plan"].every((c) => fila[c] === valores[c]) &&
  Number(fila.monto_hoy) === valores.monto_hoy &&
  Number(fila.monto_total) === valores.monto_total;

// La inscripción de este envío: la que ya existe o una nueva. La unicidad de envio_id en la base resuelve dos
// envíos iguales que llegan a la vez: el segundo choca con el índice y toma la del primero.
async function filaDelEnvio(envio, valores, estado) {
  const existente = await Inscripcion.findOne({ where: { envio_id: envio } });
  if (existente) return { fila: existente, nueva: false };
  try {
    return { fila: await Inscripcion.create({ ...valores, token: randomUUID(), envio_id: envio, estado }), nueva: true };
  } catch (error) {
    if (error?.name !== "SequelizeUniqueConstraintError") throw error;
    const otra = await Inscripcion.findOne({ where: { envio_id: envio } });
    if (!otra) throw error;
    return { fila: otra, nueva: false };
  }
}

/**
 * Crea la inscripción de la preventa. No pide cuenta. El monto NO llega del navegador: se calcula acá con
 * el medio, el plan y la fecha (precios.js).
 *  - { ok, ir }: a dónde seguir. Transferencia: la página de seguimiento (datos bancarios y comprobante).
 *    Tarjeta: el checkout de Nave.
 *  - { ok: false, campos }: errores por campo.
 *  - { ok: false, cambio: { ahora } }: el monto que se mostró ya no vale (p. ej. venció el beneficio con la
 *    página abierta). No se crea nada: la pantalla se actualiza con la hora del servidor y pide confirmar de nuevo.
 *  - { ok: false, error }: no se pudo guardar o Nave no pudo crear el pago. El texto trae una referencia para
 *    ubicar el error en el log del servidor, donde no se guardan datos personales (lib/registro.js).
 *
 * Volver a enviar el mismo formulario (mismo `envio`) no duplica nada:
 *  - si la inscripción ya avanzó (comprobante, pago o revisión), se devuelve su seguimiento sin tocarla;
 *  - si sigue sin pago ni comprobante, se actualiza con lo que se envió ahora (p. ej. falló la tarjeta y la
 *    persona eligió transferencia);
 *  - si era con tarjeta y el link de Nave ya existía para este mismo pedido, se devuelve ese link.
 */
export async function crearInscripcion(datos) {
  // Campo trampa: un bot lo completa, una persona no lo ve.
  if (datos?.empresa) return { ok: false, error: "No pudimos procesar la inscripción." };

  const r = esquema.safeParse(datos ?? {});
  if (!r.success) {
    const campos = {};
    for (const e of r.error.errors) campos[e.path[0]] ??= e.message;
    if (campos.hoyMostrado || campos.envio) return { ok: false, error: "No pudimos procesar la inscripción. Recargá la página." };
    return { ok: false, campos };
  }
  const d = r.data;
  const sede = SEDES.find((s) => s.id === d.sede);
  if (!sede) return { ok: false, campos: { sede: "Elegí tu sede" } };

  const ahora = Date.now();
  const cuenta = calcular({ medio: d.medio, plan: d.plan, ahora });
  if (cuenta.hoy !== d.hoyMostrado) return { ok: false, cambio: { ahora } };

  if (!permitirConexion("inscripcion", await headers(), CUPO.max, CUPO.ventanaMs)) {
    return { ok: false, error: "Recibimos muchas inscripciones seguidas desde tu conexión. Esperá unos minutos y probá de nuevo, o escribinos por WhatsApp." };
  }

  const tarjeta = d.medio === "tarjeta";
  const sedeNombre = `${sede.gimnasio} (${sede.lugar})`;
  const valores = {
    curso: CURSO,
    sede_id: sede.id,
    sede_nombre: sedeNombre,
    nombre: d.nombre,
    apellido: d.apellido,
    email: d.email,
    telefono: d.telefono,
    dni: d.dni,
    medio: d.medio,
    plan: d.plan,
    cuota: cuenta.cuota,
    beneficio: cuenta.beneficio,
    monto_total: cuenta.total,
    monto_hoy: cuenta.hoy,
  };
  const noGuardo = "No pudimos guardar tu inscripción. Probá de nuevo en unos minutos.";

  let fila;
  let nueva;
  try {
    // Con tarjeta nace como "pago no iniciado": pasa a "pendiente de pago" recién cuando Nave da el link.
    ({ fila, nueva } = await filaDelEnvio(d.envio, valores, tarjeta ? "pago_no_iniciado" : "pendiente_pago"));
  } catch (error) {
    return fallo("inscripcion.guardar", error, noGuardo);
  }
  const seguimiento = `/personal-trainer/inscripcion/${fila.token}`;

  // El mismo envío llegó de nuevo y la inscripción ya avanzó: no se toca.
  if (!nueva && !ABIERTA.includes(fila.estado)) return { ok: true, ir: seguimiento };

  if (!tarjeta) {
    if (!nueva) {
      try {
        await Inscripcion.update({ ...valores, estado: "pendiente_pago", checkout_url: null }, { where: { id: fila.id, estado: ABIERTA } });
      } catch (error) {
        return fallo("inscripcion.actualizar", error, noGuardo, { inscripcion: fila.id });
      }
    }
    return { ok: true, ir: seguimiento };
  }

  // Tarjeta. Mismo envío, mismo pedido y el link de Nave ya existe: la respuesta anterior se perdió, va ese link.
  if (!nueva && fila.estado === "pendiente_pago" && fila.checkout_url && mismoPedido(fila, valores)) return { ok: true, ir: fila.checkout_url };

  // Cada intento lleva su propio external_payment_id. La inscripción lo guarda junto con el link en una sola
  // actualización, y solo si nadie la cambió desde que se leyó (mismo external_payment_id que tenía).
  const externalPaymentId = randomUUID();
  const comoEstaba = { id: fila.id, estado: ABIERTA, external_payment_id: fila.external_payment_id ?? null };
  let checkoutUrl;
  try {
    // Si quien compra tiene sesión iniciada, la venta queda asociada a su cuenta (aparece en "Mi perfil").
    const usuario = await usuarioSesion();
    const base = process.env.NAVE_BACK_URL || process.env.NEXTAUTH_URL || "";
    const pago = await createNavePaymentRequest({
      externalPaymentId,
      amount: cuenta.hoy,
      // Mismo formato que el checkout general: el webhook arma la venta con estos textos.
      productName: `${CURSO} - PRESENCIAL - ${sedeNombre} - CURSO DE FORMACION`,
      productDescription: d.plan === "cuotas" ? "Pago en cuotas" : "Pago total",
      buyer: { ...(usuario && { user_id: String(usuario.id) }), name: `${d.nombre} ${d.apellido}`, user_email: d.email, doc_type: "DNI", doc_number: d.dni },
      callbackUrl: `${base}${seguimiento}`,
    });
    if (!pago?.checkout_url) throw new Error("Nave no devolvió checkout_url");
    checkoutUrl = pago.checkout_url;
  } catch (error) {
    const ref = registrarError("inscripcion.nave", error, { inscripcion: fila.id });
    // No hay link de pago: la inscripción queda como pago no iniciado, con lo que se envió ahora.
    try {
      await Inscripcion.update({ ...valores, estado: "pago_no_iniciado", checkout_url: null }, { where: comoEstaba });
    } catch (e) {
      registrarError("inscripcion.nave.estado", e, { inscripcion: fila.id });
    }
    return { ok: false, error: `No pudimos iniciar el pago con tarjeta. Probá de nuevo en unos minutos o elegí transferencia. (Ref. ${ref})` };
  }

  try {
    const [asentadas] = await Inscripcion.update({ ...valores, estado: "pendiente_pago", external_payment_id: externalPaymentId, checkout_url: checkoutUrl }, { where: comoEstaba });
    if (asentadas) return { ok: true, ir: checkoutUrl };

    // Otro envío igual se adelantó. Vale el link que dejó ese: es el del pago que la inscripción conoce.
    const actual = await Inscripcion.findByPk(fila.id);
    if (actual?.estado === "pendiente_pago" && actual.medio === "tarjeta" && actual.checkout_url) return { ok: true, ir: actual.checkout_url };
    if (actual && (!ABIERTA.includes(actual.estado) || actual.medio === "transferencia")) return { ok: true, ir: seguimiento };
    return { ok: false, error: "Tu inscripción se está procesando. Probá de nuevo en unos segundos." };
  } catch (error) {
    return fallo("inscripcion.pago", error, noGuardo, { inscripcion: fila.id });
  }
}
