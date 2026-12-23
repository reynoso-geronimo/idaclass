/**
 * Cupos para lo que se puede hacer sin cuenta (crear una inscripción, subir un comprobante).
 * Cuenta los usos de una clave dentro de una ventana de tiempo, en la memoria del proceso: alcanza para frenar
 * a quien insiste desde una misma conexión y no necesita otra infraestructura. Dos límites que conviene conocer:
 *  - se reinicia con el servidor y, si corren varios procesos, cada uno lleva su cuenta;
 *  - la conexión se identifica con la IP que informa el proxy (ipCliente), que detrás de una red compartida
 *    (wifi de un gimnasio, datos móviles) es la misma para muchas personas: por eso los cupos son amplios;
 *  - esa IP solo es confiable si delante de la app hay un proxy que la informe (ver ipCliente).
 * El tope duro de espacio en disco no depende de esto: está en la subida de comprobantes (lib/comprobantes.js).
 */
const usos = new Map(); // clave -> momentos (ms) de los usos todavía dentro de su ventana
const MAX_CLAVES = 20000;
const DIA = 24 * 60 * 60 * 1000;

/** ¿Puede usarse `clave` una vez más? Si puede, cuenta el uso. `max` usos cada `ventanaMs`. */
export function permitir(clave, max, ventanaMs, ahora = Date.now()) {
  const vigentes = (usos.get(clave) || []).filter((t) => t > ahora - ventanaMs);
  if (vigentes.length >= max) {
    usos.set(clave, vigentes);
    return false;
  }
  vigentes.push(ahora);
  usos.set(clave, vigentes);
  if (usos.size > MAX_CLAVES) podar(ahora);
  return true;
}

// Para que la memoria no crezca sin fin: se van las claves sin uso en el último día y, si igual sobran, todas.
function podar(ahora) {
  for (const [clave, momentos] of usos) {
    if (!momentos.length || momentos[momentos.length - 1] <= ahora - DIA) usos.delete(clave);
  }
  if (usos.size > MAX_CLAVES) usos.clear();
}

/**
 * IP del visitante. Por defecto, el ÚLTIMO valor de x-forwarded-for: es el que agrega el proxy que está delante
 * de la app (nginx), mientras que los anteriores los puede inventar quien hace el pedido. Si delante hay más de
 * un proxy (p. ej. Cloudflare y nginx), ese último valor es el del proxy intermedio: en ese caso se indica en
 * CLIENT_IP_HEADER qué cabecera trae la IP real (p. ej. "cf-connecting-ip").
 * Sin ningún proxy delante, cualquier cabecera la escribe el visitante y este dato no es confiable.
 */
export function ipCliente(headers) {
  const propia = process.env.CLIENT_IP_HEADER?.trim().toLowerCase();
  if (propia) return headers.get(propia)?.trim() || "desconocida";
  const cadena = (headers.get("x-forwarded-for") || "").split(",").map((v) => v.trim()).filter(Boolean);
  return cadena[cadena.length - 1] || "desconocida";
}

const DEL_SERVIDOR = /^(127\.|::1$|::ffff:127\.)/; // la app viendo a su propio proxy, no al visitante
let avisado = false;

/**
 * Cupo por conexión: `max` usos cada `ventanaMs` para la IP del visitante.
 * Si esa IP no se conoce (el proxy no manda X-Forwarded-For y Next pone la del propio servidor), todo el sitio
 * compartiría una sola cuenta y un pico normal de inscripciones quedaría bloqueado: en ese caso el cupo es
 * 10 veces más amplio y se avisa una vez en el log para que se corrija la configuración del proxy.
 */
export function permitirConexion(prefijo, headers, max, ventanaMs, ahora = Date.now()) {
  const ip = ipCliente(headers);
  if (ip !== "desconocida" && !DEL_SERVIDOR.test(ip)) return permitir(`${prefijo}:${ip}`, max, ventanaMs, ahora);
  if (!avisado) {
    avisado = true;
    console.warn("[limites] El proxy no informa la IP del visitante (falta X-Forwarded-For o CLIENT_IP_HEADER): los cupos por conexión se cuentan para todo el sitio junto, 10 veces más amplios.");
  }
  return permitir(`${prefijo}:sin-ip`, max * 10, ventanaMs, ahora);
}
