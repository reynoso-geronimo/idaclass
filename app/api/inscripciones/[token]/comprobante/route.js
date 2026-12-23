import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { Op } from "sequelize";
import Inscripcion from "@/models/Inscripcion";
import { ADMITE_COMPROBANTE, COMPROBANTES_DIR, COMPROBANTES_PENDIENTES_MAX, COMPROBANTE_MAX, SIN_APROBAR, borrarComprobante, tipoComprobante } from "@/lib/comprobantes";
import { permitir, permitirConexion } from "@/lib/limites";
import { registrarError } from "@/lib/registro";

const error = (texto, status) => Response.json({ error: texto }, { status });
const HORA = 60 * 60 * 1000;
// Subidas por hora: por conexión (amplio: un wifi compartido son muchas personas) y por inscripción.
const CUPO_IP = 60;
const CUPO_INSCRIPCION = 10;

/**
 * Recibe el comprobante de transferencia de una inscripción (multipart, campo "archivo").
 * Lo identifica el token de la URL. Acepta JPG, PNG, WEBP o PDF hasta 8 MB, decidido por el contenido del archivo.
 * Se guarda en la carpeta privada (nunca en /public) con un nombre propio: el nombre original no se usa.
 *
 * Una inscripción tiene un solo comprobante. El reemplazo es condicional: solo se asienta si la inscripción
 * sigue admitiendo comprobante y sigue teniendo el mismo que tenía cuando empezó la subida. Si mientras tanto
 * la aprobaron o entró otra subida, esta se descarta y su archivo se borra. Al reemplazar, se borra el anterior.
 *
 * Como no pide cuenta, tiene cupos: subidas por hora por conexión y por inscripción (lib/limites.js) y un tope
 * de comprobantes sin aprobar guardados a la vez (lib/comprobantes.js), que es lo que acota el espacio en disco.
 */
export async function POST(request, { params }) {
  const { token } = await params;
  if (!/^[0-9a-f-]{36}$/.test(token)) return error("Inscripción no encontrada.", 404);

  // Corte temprano por tamaño declarado; después se controla el tamaño real.
  if (Number(request.headers.get("content-length")) > COMPROBANTE_MAX + 64 * 1024) return error("El archivo pesa más de 8 MB.", 413);

  if (!permitirConexion("subida", request.headers, CUPO_IP, HORA)) return error("Recibimos muchos archivos seguidos desde tu conexión. Esperá unos minutos y probá de nuevo.", 429);

  let inscripcion;
  let guardados = 0;
  try {
    inscripcion = await Inscripcion.findOne({ where: { token } });
    // Tope de espacio: un reemplazo no suma archivos; uno nuevo solo entra si hay lugar.
    if (inscripcion && !inscripcion.comprobante_archivo) {
      guardados = await Inscripcion.count({ where: { estado: SIN_APROBAR, comprobante_archivo: { [Op.ne]: null } } });
    }
  } catch (e) {
    // La consulta lleva el token: no se registra la excepción entera.
    const ref = registrarError("comprobante.leer", e);
    return error(`No pudimos recibir el comprobante. Probá de nuevo en unos minutos. (Ref. ${ref})`, 500);
  }
  if (!inscripcion || inscripcion.medio !== "transferencia") return error("Inscripción no encontrada.", 404);
  if (!ADMITE_COMPROBANTE.includes(inscripcion.estado)) return error("Esta inscripción ya está confirmada.", 409);
  if (!permitir(`subida:inscripcion:${inscripcion.id}`, CUPO_INSCRIPCION, HORA)) return error("Subiste varios archivos seguidos. Esperá un rato y probá de nuevo, o mandanos el comprobante por WhatsApp.", 429);
  const anterior = inscripcion.comprobante_archivo || null;
  if (!anterior && guardados >= COMPROBANTES_PENDIENTES_MAX) {
    console.error("Tope de comprobantes sin aprobar alcanzado:", guardados, "de", COMPROBANTES_PENDIENTES_MAX);
    return error("En este momento no podemos recibir el archivo por acá. Mandanos el comprobante por WhatsApp.", 503);
  }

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
  const ahora = new Date();
  // Cambiar el archivo de un comprobante que ya espera revisión no lo manda al final de la cola.
  const enCola = inscripcion.estado === "comprobante_recibido" && inscripcion.a_revisar_desde;
  let cambiadas = 0;
  try {
    [cambiadas] = await Inscripcion.update(
      {
        comprobante_archivo: nombre,
        comprobante_tipo: tipo.mime,
        comprobante_subido_at: ahora,
        a_revisar_desde: enCola ? inscripcion.a_revisar_desde : ahora,
        estado: "comprobante_recibido",
        revisado_por: null,
        revisado_at: null,
      },
      { where: { id: inscripcion.id, medio: "transferencia", estado: ADMITE_COMPROBANTE, comprobante_archivo: anterior } }
    );
  } catch (e) {
    await borrarComprobante(nombre);
    const ref = registrarError("comprobante.guardar", e, { inscripcion: inscripcion.id });
    return error(`No pudimos guardar el comprobante. Probá de nuevo en unos minutos. (Ref. ${ref})`, 500);
  }
  if (!cambiadas) {
    await borrarComprobante(nombre);
    return error("Tu inscripción cambió mientras subías el archivo. Recargá la página para ver cómo quedó.", 409);
  }

  if (anterior) await borrarComprobante(anterior);
  return Response.json({ ok: true });
}
