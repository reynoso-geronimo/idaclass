import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import Inscripcion from "@/models/Inscripcion";
import { ADMITE_COMPROBANTE, COMPROBANTES_DIR, COMPROBANTE_MAX, borrarComprobante, tipoComprobante } from "@/lib/comprobantes";

const error = (texto, status) => Response.json({ error: texto }, { status });

/**
 * Recibe el comprobante de transferencia de una inscripción (multipart, campo "archivo").
 * Lo identifica el token de la URL. Acepta JPG, PNG, WEBP o PDF hasta 8 MB, decidido por el contenido del archivo.
 * Se guarda en la carpeta privada (nunca en /public) con un nombre propio: el nombre original no se usa.
 *
 * Una inscripción tiene un solo comprobante. El reemplazo es condicional: solo se asienta si la inscripción
 * sigue admitiendo comprobante y sigue teniendo el mismo que tenía cuando empezó la subida. Si mientras tanto
 * la aprobaron o entró otra subida, esta se descarta y su archivo se borra. Al reemplazar, se borra el anterior.
 */
export async function POST(request, { params }) {
  const { token } = await params;
  if (!/^[0-9a-f-]{36}$/.test(token)) return error("Inscripción no encontrada.", 404);

  // Corte temprano por tamaño declarado; después se controla el tamaño real.
  if (Number(request.headers.get("content-length")) > COMPROBANTE_MAX + 64 * 1024) return error("El archivo pesa más de 8 MB.", 413);

  const inscripcion = await Inscripcion.findOne({ where: { token } });
  if (!inscripcion || inscripcion.medio !== "transferencia") return error("Inscripción no encontrada.", 404);
  if (!ADMITE_COMPROBANTE.includes(inscripcion.estado)) return error("Esta inscripción ya está confirmada.", 409);
  const anterior = inscripcion.comprobante_archivo || null;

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

  const nombre = `${token}-${Date.now()}-${randomBytes(4).toString("hex")}.${tipo.ext}`;
  await mkdir(COMPROBANTES_DIR, { recursive: true });
  await writeFile(path.join(COMPROBANTES_DIR, nombre), bytes, { flag: "wx" });

  // El nombre nuevo es único, así que si la condición se cumple la fila siempre cambia (cuenta 1).
  let cambiadas = 0;
  try {
    [cambiadas] = await Inscripcion.update(
      {
        comprobante_archivo: nombre,
        comprobante_tipo: tipo.mime,
        comprobante_subido_at: new Date(),
        estado: "comprobante_recibido",
        revisado_por: null,
        revisado_at: null,
      },
      { where: { id: inscripcion.id, medio: "transferencia", estado: ADMITE_COMPROBANTE, comprobante_archivo: anterior } }
    );
  } catch (e) {
    await borrarComprobante(nombre);
    console.error("No se pudo asentar el comprobante:", inscripcion.id, e);
    return error("No pudimos guardar el comprobante. Probá de nuevo en unos minutos.", 500);
  }
  if (!cambiadas) {
    await borrarComprobante(nombre);
    return error("Tu inscripción cambió mientras subías el archivo. Recargá la página para ver cómo quedó.", 409);
  }

  if (anterior) await borrarComprobante(anterior);
  return Response.json({ ok: true });
}
