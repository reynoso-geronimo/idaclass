import { mkdir, writeFile } from "fs/promises";
import path from "path";
import Inscripcion from "@/models/Inscripcion";
import { COMPROBANTES_DIR, COMPROBANTE_MAX, tipoComprobante } from "@/lib/comprobantes";

const error = (texto, status) => Response.json({ error: texto }, { status });

/**
 * Recibe el comprobante de transferencia de una inscripción (multipart, campo "archivo").
 * Lo identifica el token de la URL. Acepta JPG, PNG, WEBP o PDF hasta 8 MB, decidido por el contenido del archivo.
 * Se guarda en la carpeta privada (nunca en /public) con un nombre propio: el nombre original no se usa.
 */
export async function POST(request, { params }) {
  const { token } = await params;
  if (!/^[0-9a-f-]{36}$/.test(token)) return error("Inscripción no encontrada.", 404);

  // Corte temprano por tamaño declarado; después se controla el tamaño real.
  if (Number(request.headers.get("content-length")) > COMPROBANTE_MAX + 64 * 1024) return error("El archivo pesa más de 8 MB.", 413);

  const inscripcion = await Inscripcion.findOne({ where: { token } });
  if (!inscripcion || inscripcion.medio !== "transferencia") return error("Inscripción no encontrada.", 404);
  if (inscripcion.estado === "pagada") return error("Esta inscripción ya está confirmada.", 409);

  let archivo;
  try {
    archivo = (await request.formData()).get("archivo");
  } catch {
    return error("No pudimos leer el archivo.", 400);
  }
  if (!archivo || typeof archivo === "string") return error("Elegí el archivo del comprobante.", 400);
  if (archivo.size > COMPROBANTE_MAX) return error("El archivo pesa más de 8 MB.", 413);

  const bytes = Buffer.from(await archivo.arrayBuffer());
  const tipo = tipoComprobante(bytes);
  if (!tipo) return error("Subí una foto (JPG, PNG o WEBP) o un PDF.", 415);

  const nombre = `${token}-${Date.now()}.${tipo.ext}`;
  await mkdir(COMPROBANTES_DIR, { recursive: true });
  await writeFile(path.join(COMPROBANTES_DIR, nombre), bytes, { flag: "wx" });

  await inscripcion.update({
    comprobante_archivo: nombre,
    comprobante_tipo: tipo.mime,
    comprobante_subido_at: new Date(),
    estado: "comprobante_recibido",
    revisado_por: null,
    revisado_at: null,
  });

  return Response.json({ ok: true });
}
