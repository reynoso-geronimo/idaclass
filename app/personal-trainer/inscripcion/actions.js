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
});

/**
 * Crea la inscripción de la preventa. No pide cuenta. El monto NO llega del navegador: se calcula acá con
 * el medio, el plan y la fecha (precios.js).
 *  - transferencia: devuelve { ok, ir } con la página de seguimiento, donde están los datos bancarios y se sube el comprobante.
 *  - tarjeta: crea la intención de pago en Nave y devuelve { ok, ir } con el checkout de Nave.
 * Si algo falla devuelve { ok: false, error } o { ok: false, campos } (errores por campo).
 */
export async function crearInscripcion(datos) {
  // Campo trampa: un bot lo completa, una persona no lo ve.
  if (datos?.empresa) return { ok: false, error: "No pudimos procesar la inscripción." };

  const r = esquema.safeParse(datos);
  if (!r.success) {
    const campos = {};
    for (const e of r.error.errors) campos[e.path[0]] ??= e.message;
    return { ok: false, campos };
  }
  const d = r.data;
  const sede = SEDES.find((s) => s.id === d.sede);
  if (!sede) return { ok: false, campos: { sede: "Elegí tu sede" } };

  const cuenta = calcular({ medio: d.medio, plan: d.plan });
  const token = randomUUID();
  const externalPaymentId = d.medio === "tarjeta" ? randomUUID() : null;
  const sedeNombre = `${sede.gimnasio} (${sede.lugar})`;

  try {
    await Inscripcion.create({
      token,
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
      external_payment_id: externalPaymentId,
    });
  } catch (error) {
    console.error("No se pudo guardar la inscripción:", error);
    return { ok: false, error: "No pudimos guardar tu inscripción. Probá de nuevo en unos minutos." };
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
    return { ok: false, error: "No pudimos iniciar el pago con tarjeta. Probá de nuevo en unos minutos o elegí transferencia." };
  }
}
