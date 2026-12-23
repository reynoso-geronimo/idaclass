"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Inscripcion from "@/models/Inscripcion";
import { emailBackoffice } from "@/lib/backoffice";

/**
 * Decisión de un operador sobre una inscripción. Solo para quien pasa emailBackoffice().
 *  - aprobar / rechazar (transferencia): la decisión vale para el comprobante Y el estado que el operador tenía
 *    en pantalla. El formulario manda los dos y la actualización los exige: si mientras tanto el alumno subió
 *    otro archivo o un compañero ya decidió (p. ej. la rechazó), no se toca nada y se avisa el conflicto.
 *    Aprobar una rechazada (revertir el rechazo) solo es posible desde la fila que ya se ve como rechazada.
 *  - confirmar_tarjeta: para un pago con tarjeta que Nave no pudo asentar solo (pendiente o "a revisar"),
 *    después de verificarlo en Nave. Vale para el estado que el operador tenía en pantalla.
 * Cada actualización cambia el estado, así que la cuenta de filas dice si se aplicó (1) o hubo conflicto (0).
 */
const DESDE = {
  aprobar: ["comprobante_recibido", "rechazada"],
  rechazar: ["comprobante_recibido"],
  confirmar_tarjeta: ["pendiente_pago", "pago_a_revisar"],
};

export async function revisarInscripcion(formData) {
  const email = await emailBackoffice();
  if (!email) throw new Error("Sin permiso");

  const id = Number(formData.get("id"));
  const decision = formData.get("decision");
  const comprobante = formData.get("comprobante");
  const estadoVisto = formData.get("estado");
  const pagina = Math.max(1, Number(formData.get("pagina")) || 1);
  if (!Number.isInteger(id) || id < 1) throw new Error("Datos inválidos");
  // El estado que el operador veía tiene que ser uno desde el que esa decisión es posible.
  if (!DESDE[decision]?.includes(estadoVisto)) throw new Error("Datos inválidos");

  let where;
  let estado;
  if (decision === "confirmar_tarjeta") {
    estado = "pagada";
    where = { id, medio: "tarjeta", estado: estadoVisto };
  } else {
    if (typeof comprobante !== "string" || !comprobante) throw new Error("Datos inválidos");
    estado = decision === "aprobar" ? "pagada" : "rechazada";
    where = { id, medio: "transferencia", estado: estadoVisto, comprobante_archivo: comprobante };
  }

  const [cambiadas] = await Inscripcion.update({ estado, revisado_por: email, revisado_at: new Date() }, { where });
  revalidatePath("/backoffice/inscripciones");
  redirect(`/backoffice/inscripciones?pagina=${pagina}&aviso=${cambiadas ? "ok" : "conflicto"}&id=${id}`);
}
