import { readFile } from "fs/promises";
import path from "path";
import Inscripcion from "@/models/Inscripcion";
import { emailBackoffice } from "@/lib/backoffice";
import { COMPROBANTES_DIR } from "@/lib/comprobantes";

/**
 * Sirve el comprobante de una inscripción, solo a quien pasa emailBackoffice().
 * Con ?v=<archivo> (como lo arma la lista) responde 409 si ese ya no es el comprobante vigente: el operador se
 * entera de que el alumno subió otro, en vez de ver uno distinto del que figura en su pantalla.
 */
export async function GET(request, { params }) {
  if (!(await emailBackoffice())) return new Response("No encontrado", { status: 404 });
  const { id } = await params;
  const inscripcion = /^\d+$/.test(id) ? await Inscripcion.findByPk(Number(id)) : null;
  const archivo = inscripcion?.comprobante_archivo;
  // El nombre lo generó el servidor al subirlo; igual se controla que no salga de la carpeta.
  if (!archivo || path.basename(archivo) !== archivo) return new Response("No encontrado", { status: 404 });
  const pedido = new URL(request.url).searchParams.get("v");
  if (pedido && pedido !== archivo) {
    return new Response("El alumno subió otro comprobante después de que abriste la lista. Recargá la lista de inscripciones.", {
      status: 409,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "private, no-store" },
    });
  }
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
