import { randomBytes } from "crypto";

/**
 * Registra un error del checkout sin datos personales y devuelve una referencia corta para ubicarlo en el log.
 * No se registra la excepción entera: los errores de la base traen la consulta con sus valores (DNI, teléfono,
 * email, token de seguimiento) y los de Nave, la respuesta con los datos del comprador. Queda solo:
 *  - el nombre del error y su código (el de MySQL o el de Node, si lo hay),
 *  - el estado HTTP, si es un error de la API de Nave,
 *  - el mensaje, únicamente cuando no viene ni de la base ni de Nave (p. ej. falta una variable de entorno),
 *  - `extra`: datos que no identifican a nadie (id interno de la inscripción, id del pago).
 */
export function registrarError(contexto, error, extra = {}) {
  const ref = randomBytes(4).toString("hex").toUpperCase();
  const deLaBase = (typeof error?.name === "string" && error.name.startsWith("Sequelize")) || error?.sql != null || error?.parent != null;
  const deNave = error?.status != null;
  const detalle = {
    nombre: error?.name,
    codigo: error?.original?.code ?? error?.parent?.code ?? error?.code,
    ...(deNave && { estado: error.status }),
    ...(!deLaBase && !deNave && typeof error?.message === "string" && { mensaje: error.message.slice(0, 200) }),
    ...extra,
  };
  console.error(`[${contexto}] ref=${ref}`, detalle);
  return ref;
}
