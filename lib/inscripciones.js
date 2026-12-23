import { Op } from "sequelize";
import Inscripcion from "../models/Inscripcion.js";

const centavos = (v) => Math.round(Number(v) * 100);
const informado = (m) => m != null && m.value != null && Number.isFinite(Number(m.value));
const esIgual = (m, esperado) => m.currency === "ARS" && centavos(m.value) === esperado;

/**
 * ¿El pago aprobado por Nave es el que esperaba esta inscripción? Se compara lo que Nave dice que cobró
 * (consultado con nuestras credenciales, no lo que trae la notificación) con lo que la inscripción debía pagar hoy.
 *  - `principal`: el importe del pago sin el costo financiero de la tarjeta ({ value, currency }). Es el que manda:
 *    si Nave lo informa, tiene que ser exactamente el esperado. Los intereses no completan un importe menor
 *    (p. ej. principal $60.000 y total financiado $67.200 no paga una inscripción de $67.200).
 *  - `total`: el total con el costo financiero. Solo se mira si Nave no informa el principal.
 */
export function pagoCoincide(inscripcion, { principal, total } = {}) {
  if (inscripcion.medio !== "tarjeta") return false;
  const esperado = centavos(inscripcion.monto_hoy);
  if (informado(principal)) return esIgual(principal, esperado);
  return informado(total) && esIgual(total, esperado);
}

/**
 * Asienta en la inscripción un pago APROBADO de Nave. Solo se usa el external_payment_id que devuelve Nave al
 * consultar el pago: lo generamos nosotros al crear la inscripción y es lo que une el pago con ella.
 *  - "sin_inscripcion": el pago no es de una inscripción (venta del checkout general).
 *  - "ya_pagada": ya estaba confirmada (Nave repite las notificaciones).
 *  - "pagada": el importe y la moneda coinciden.
 *  - "pago_a_revisar": Nave aprobó un pago que no coincide con lo esperado; lo decide una persona en el backoffice.
 * Si la base falla, lanza: quien llama tiene que responderle a Nave con error para que reintente.
 */
export async function confirmarPagoNave({ externalPaymentId, paymentId, principal, total }) {
  if (!externalPaymentId) return "sin_inscripcion";
  const inscripcion = await Inscripcion.findOne({ where: { external_payment_id: String(externalPaymentId) } });
  if (!inscripcion) return "sin_inscripcion";
  if (inscripcion.estado === "pagada") return "ya_pagada";

  const estado = pagoCoincide(inscripcion, { principal, total }) ? "pagada" : "pago_a_revisar";
  const cambios = { estado, payment_id_nave: String(paymentId) };
  // Entra a la cola de revisión una sola vez: una notificación repetida no la manda al final.
  if (estado === "pago_a_revisar" && inscripcion.estado !== "pago_a_revisar") cambios.a_revisar_desde = new Date();
  await Inscripcion.update(cambios, { where: { id: inscripcion.id, estado: { [Op.ne]: "pagada" } } });
  if (estado === "pago_a_revisar") {
    console.error("Pago Nave aprobado que no coincide con la inscripción:", { inscripcion: inscripcion.id, paymentId, esperado: inscripcion.monto_hoy, principal, total });
  }
  return estado;
}
