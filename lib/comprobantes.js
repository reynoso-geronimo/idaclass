import { unlink } from "fs/promises";
import path from "path";

/**
 * Comprobantes de transferencia: se guardan fuera de /public, en una carpeta privada del servidor
 * (COMPROBANTES_DIR; por defecto .data/comprobantes dentro del proyecto). Solo se sirven desde el backoffice.
 */
export const COMPROBANTES_DIR = process.env.COMPROBANTES_DIR || path.join(process.cwd(), ".data", "comprobantes");
export const COMPROBANTE_MAX = 8 * 1024 * 1024; // 8 MB

// Estados en los que una inscripción por transferencia todavía admite (otro) comprobante.
export const ADMITE_COMPROBANTE = ["pendiente_pago", "comprobante_recibido", "rechazada"];

/**
 * Tope de espacio en disco. Cada inscripción guarda un solo comprobante (hasta 8 MB) y subirlo no pide cuenta,
 * así que lo que hay que acotar es cuántos comprobantes SIN APROBAR se guardan a la vez (recibidos y rechazados):
 * con el tope lleno no se aceptan comprobantes de inscripciones nuevas hasta que alguien revise o se limpie
 * (scripts/limpiar-comprobantes.mjs). Los aprobados no cuentan: son pagos reales y se conservan.
 * Por defecto 1000 (8 GB en el peor caso); se cambia con COMPROBANTES_PENDIENTES_MAX.
 */
export const SIN_APROBAR = ["comprobante_recibido", "rechazada"];
export const COMPROBANTES_PENDIENTES_MAX = Math.max(1, Number(process.env.COMPROBANTES_PENDIENTES_MAX) || 1000);

// Borra un comprobante de la carpeta privada. No falla si ya no está; nunca sale de la carpeta.
// El nombre del archivo lleva el token de seguimiento, así que no se escribe en el log.
export async function borrarComprobante(nombre) {
  if (!nombre || path.basename(nombre) !== nombre) return;
  try {
    await unlink(path.join(COMPROBANTES_DIR, nombre));
  } catch (error) {
    if (error?.code !== "ENOENT") console.error("No se pudo borrar un comprobante:", error?.code || error?.name);
  }
}

// El tipo se decide por los primeros bytes del archivo, no por el nombre ni por lo que diga el navegador.
export function tipoComprobante(bytes) {
  const b = bytes;
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", mime: "image/png" };
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return { ext: "webp", mime: "image/webp" };
  if (b.subarray(0, 5).toString("latin1") === "%PDF-") return { ext: "pdf", mime: "application/pdf" };
  return null;
}

// Datos de la cuenta para transferir: se cargan en el servidor (.env), no en el código.
export function datosTransferencia() {
  const d = {
    titular: process.env.TRANSFERENCIA_TITULAR,
    banco: process.env.TRANSFERENCIA_BANCO,
    cbu: process.env.TRANSFERENCIA_CBU,
    alias: process.env.TRANSFERENCIA_ALIAS,
    cuit: process.env.TRANSFERENCIA_CUIT,
  };
  return d.cbu || d.alias ? d : null;
}
