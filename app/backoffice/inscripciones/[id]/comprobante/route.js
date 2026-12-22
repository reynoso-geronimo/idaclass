import { readFile } from "fs/promises";
import path from "path";
import Inscripcion from "@/models/Inscripcion";
import { emailBackoffice } from "@/lib/backoffice";
import { COMPROBANTES_DIR } from "@/lib/comprobantes";

/** Sirve el comprobante de una inscripción, solo a los emails de BACKOFFICE_EMAILS. */
export async function GET(_request, { params }) {
  if (!(await emailBackoffice())) return new Response("No encontrado", { status: 404 });
  const { id } = await params;
  const inscripcion = /^\d+$/.test(id) ? await Inscripcion.findByPk(Number(id)) : null;
  const archivo = inscripcion?.comprobante_archivo;
  // El nombre lo generó el servidor al subirlo; igual se controla que no salga de la carpeta.
  if (!archivo || path.basename(archivo) !== archivo) return new Response("No encontrado", { status: 404 });
  try {
    const bytes = await readFile(path.join(COMPROBANTES_DIR, archivo));
    return new Response(bytes, {
      headers: {
        "Content-Type": inscripcion.comprobante_tipo || "application/octet-stream",
        "Content-Disposition": `inline; filename="comprobante-${inscripcion.id}${path.extname(archivo)}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("No encontrado", { status: 404 });
  }
}
