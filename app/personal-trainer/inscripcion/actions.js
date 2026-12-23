"use server";

import { randomUUID } from "crypto";
import { z } from "zod";
import Inscripcion from "@/models/Inscripcion";
import { createNavePaymentRequest } from "@/lib/nave";
import { SEDES } from "../_components/datos";
import { calcular } from "../_components/precios";

const CURSO = "Personal Trainer";

const esquema = z.object({
  sede: z.string().min(1),
  nombre: z.string().trim().min(2, "Ingresá tu nombre").max(100),
  apellido: z.string().trim().min(2, "Ingresá tu apellido").max(100),
  email: z.string().trim().toLowerCase().email("Ingresá un email válido").max(190),
  telefono: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s()-]{7,28}$/, "Ingresá un teléfono válido"),
  dni: z
    .string()
    .trim()
    .regex(/^[\dA-Za-z.-]{6,20}$/, "Ingresá tu DNI"),
  medio: z.enum(["transferencia", "tarjeta"]),
  plan: z.enum(["cuotas", "unico"]),
  // Lo que la pantalla le mostró a la persona como "Hoy pagás". No se cobra: solo se compara.
  hoyMostrado: z.coerce.number().int().nonnegative(),
  // Inscripción anterior cuyo pago con tarjeta no se pudo iniciar: se reutiliza en vez de crear otra.
  reintento: z
    .string()
    .regex(/^[0-9a-f-]{36}$/)
    .optional(),
});

/**
 * Crea la inscripción de la preventa. No pide cuenta. El monto NO llega del navegador: se calcula acá con
 * el medio, el plan y la fecha (precios.js).
 *  - { ok, ir }: a dónde seguir. Transferencia: la página de seguimiento (datos bancarios y comprobante).
 *    Tarjeta: el checkout de Nave.
 *  - { ok: false, campos }: errores por campo.
 *  - { ok: false, cambio: { ahora } }: el monto que se mostró ya no vale (p. ej. venció el beneficio con la
 *    página abierta). No se crea nada: la pantalla se actualiza con la hora del servidor y pide confirmar de nuevo.
 *  - { ok: false, error, reintento }: Nave no pudo crear el pago. La inscripción queda "pago_no_iniciado" y su
 *    token vuelve en `reintento` para que el próximo intento (con tarjeta o por transferencia) la reutilice.
 */
export async function crearInscripcion(datos) {
  // Campo trampa: un bot lo completa, una persona no lo ve.
  if (datos?.empresa) return { ok: false, error: "No pudimos procesar la inscripción." };

  const r = esquema.safeParse({ ...datos, reintento: datos?.reintento || undefined });
  if (!r.success) {
    const campos = {};
    for (const e of r.error.errors) campos[e.path[0]] ??= e.message;
    if (campos.hoyMostrado || campos.reintento) return { ok: false, error: "No pudimos procesar la inscripción. Recargá la página." };
    return { ok: false, campos };
  }
  const d = r.data;
  const sede = SEDES.find((s) => s.id === d.sede);
  if (!sede) return { ok: false, campos: { sede: "Elegí tu sede" } };

  const ahora = Date.now();
  const cuenta = calcular({ medio: d.medio, plan: d.plan, ahora });
  if (cuenta.hoy !== d.hoyMostrado) return { ok: false, cambio: { ahora } };

  const externalPaymentId = d.medio === "tarjeta" ? randomUUID() : null;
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
    estado: "pendiente_pago",
    external_payment_id: externalPaymentId,
  };

  let token = null;
  try {
    // Reintento: se pisa la inscripción cuyo pago no llegó a iniciarse (y solo esa: el estado lo exige).
    if (d.reintento) {
      const [reutilizadas] = await Inscripcion.update(valores, { where: { token: d.reintento, estado: "pago_no_iniciado" } });
      if (reutilizadas) token = d.reintento;
    }
    if (!token) {
      token = randomUUID();
      await Inscripcion.create({ ...valores, token });
    }
  } catch (error) {
    console.error("No se pudo guardar la inscripción:", error);
    return { ok: false, error: "No pudimos guardar tu inscripción. Probá de nuevo en unos minutos.", reintento: d.reintento };
  }

  const seguimiento = `/personal-trainer/inscripcion/${token}`;
  if (d.medio === "transferencia") return { ok: true, ir: seguimiento };

  try {
    const base = process.env.NAVE_BACK_URL || process.env.NEXTAUTH_URL || "";
    const pago = await createNavePaymentRequest({
      externalPaymentId,
      amount: cuenta.hoy,
      // Mismo formato que el checkout general: el webhook arma la venta con estos textos.
      productName: `${CURSO} - PRESENCIAL - ${sedeNombre} - CURSO DE FORMACION`,
      productDescription: d.plan === "cuotas" ? "Pago en cuotas" : "Pago total",
      buyer: { name: `${d.nombre} ${d.apellido}`, user_email: d.email, doc_type: "DNI", doc_number: d.dni },
      callbackUrl: `${base}${seguimiento}`,
    });
    if (!pago?.checkout_url) throw new Error("Nave no devolvió checkout_url: " + JSON.stringify(pago));
    return { ok: true, ir: pago.checkout_url };
  } catch (error) {
    console.error("Error creando la intención de pago en Nave:", error);
    // No hay link de pago: la inscripción no queda como "pendiente de pago" sino como pago no iniciado.
    try {
      await Inscripcion.update({ estado: "pago_no_iniciado" }, { where: { token, estado: "pendiente_pago", external_payment_id: externalPaymentId } });
    } catch (e) {
      console.error("No se pudo marcar la inscripción como pago no iniciado:", token, e);
    }
    return { ok: false, error: "No pudimos iniciar el pago con tarjeta. Probá de nuevo en unos minutos o elegí transferencia.", reintento: token };
  }
}
