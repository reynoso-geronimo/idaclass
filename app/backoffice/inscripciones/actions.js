"use server";

import { revalidatePath } from "next/cache";
import Inscripcion from "@/models/Inscripcion";
import { emailBackoffice } from "@/lib/backoffice";

/** Aprueba o rechaza el comprobante de una inscripción. Solo para los emails de BACKOFFICE_EMAILS. */
export async function revisarInscripcion(formData) {
  const email = await emailBackoffice();
  if (!email) throw new Error("Sin permiso");
  const id = Number(formData.get("id"));
  const estado = formData.get("estado");
  if (!Number.isInteger(id) || !["pagada", "rechazada"].includes(estado)) throw new Error("Datos inválidos");
  // Solo se revisa lo que tiene un comprobante esperando (o lo que se rechazó por error).
  await Inscripcion.update(
    { estado, revisado_por: email, revisado_at: new Date() },
    { where: { id, medio: "transferencia", estado: ["comprobante_recibido", "rechazada"] } }
  );
  revalidatePath("/backoffice/inscripciones");
}
