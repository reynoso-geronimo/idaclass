"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Inscripcion from "@/models/Inscripcion";
import { emailBackoffice } from "@/lib/backoffice";

/**
 * Decisión de un operador sobre una inscripción. Solo para quien pasa emailBackoffice().
 *  - aprobar / rechazar (transferencia): la decisión vale para el comprobante que el operador tenía en pantalla.
 *    El formulario manda el nombre de ese archivo y la actualización lo exige: si el alumno subió otro mientras
 *    tanto, no se toca nada y se avisa el conflicto.
 *  - confirmar_tarjeta: para un pago con tarjeta que Nave no pudo asentar solo (pendiente o "a revisar"),
 *    después de verificarlo en Nave. Vale para el estado que el operador tenía en pantalla.
 * Cada actualización cambia el estado, así que la cuenta de filas dice si se aplicó (1) o hubo conflicto (0).
 */
export async function revisarInscripcion(formData) {
  const email = await emailBackoffice();
  if (!email) throw new Error("Sin permiso");

  const id = Number(formData.get("id"));
  const decision = formData.get("decision");
  const comprobante = formData.get("comprobante");
  const estadoVisto = formData.get("estado");
  const pagina = Math.max(1, Number(formData.get("pagina")) || 1);
  if (!Number.isInteger(id) || id < 1) throw new Error("Datos inválidos");

  let where;
  let estado;
  if (decision === "aprobar" || decision === "rechazar") {
    if (typeof comprobante !== "string" || !comprobante) throw new Error("Datos inválidos");
    estado = decision === "aprobar" ? "pagada" : "rechazada";
    where = {
      id,
      medio: "transferencia",
      estado: decision === "aprobar" ? ["comprobante_recibido", "rechazada"] : "comprobante_recibido",
      comprobante_archivo: comprobante,
    };
  } else if (decision === "confirmar_tarjeta") {
    if (!["pendiente_pago", "pago_a_revisar"].includes(estadoVisto)) throw new Error("Datos inválidos");
    estado = "pagada";
    where = { id, medio: "tarjeta", estado: estadoVisto };
  } else {
    throw new Error("Datos inválidos");
  }

  const [cambiadas] = await Inscripcion.update({ estado, revisado_por: email, revisado_at: new Date() }, { where });
  revalidatePath("/backoffice/inscripciones");
  redirect(`/backoffice/inscripciones?pagina=${pagina}&aviso=${cambiadas ? "ok" : "conflicto"}&id=${id}`);
}
