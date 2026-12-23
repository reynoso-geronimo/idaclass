import { Op } from "sequelize";
import Inscripcion from "../models/Inscripcion.js";

const centavos = (v) => Math.round(Number(v) * 100);

/**
 * ¿El pago aprobado por Nave es el que esperaba esta inscripción? Se compara lo que Nave dice que cobró
 * (consultado con nuestras credenciales, no lo que trae la notificación) con lo que la inscripción debía pagar hoy.
 * `montos`: los importes del pago, cada uno { value, currency }. Alcanza con que uno coincida, porque Nave informa
 * el importe pedido y, aparte, el total con el costo financiero de la tarjeta.
 */
export function pagoCoincide(inscripcion, montos) {
  if (inscripcion.medio !== "tarjeta") return false;
  const esperado = centavos(inscripcion.monto_hoy);
  return (montos || []).some((m) => m && m.currency === "ARS" && Number.isFinite(Number(m.value)) && centavos(m.value) === esperado);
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
export async function confirmarPagoNave({ externalPaymentId, paymentId, montos }) {
  if (!externalPaymentId) return "sin_inscripcion";
  const inscripcion = await Inscripcion.findOne({ where: { external_payment_id: String(externalPaymentId) } });
  if (!inscripcion) return "sin_inscripcion";
  if (inscripcion.estado === "pagada") return "ya_pagada";

  const estado = pagoCoincide(inscripcion, montos) ? "pagada" : "pago_a_revisar";
  await Inscripcion.update(
    { estado, payment_id_nave: String(paymentId) },
    { where: { id: inscripcion.id, estado: { [Op.ne]: "pagada" } } }
  );
  if (estado === "pago_a_revisar") {
    console.error("Pago Nave aprobado que no coincide con la inscripción:", { inscripcion: inscripcion.id, paymentId, esperado: inscripcion.monto_hoy, montos });
  }
  return estado;
}
