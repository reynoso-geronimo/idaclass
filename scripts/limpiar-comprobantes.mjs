// Limpieza de comprobantes de transferencia que ya no hacen falta, para que no ocupen disco para siempre.
// Pensado para correr cada tanto (a mano o con cron). Borra ARCHIVOS, nunca inscripciones:
//   1. Comprobantes rechazados hace más de N días que el alumno no reemplazó: se borra el archivo y la
//      inscripción queda "rechazada" sin archivo (puede subir otro cuando quiera).
//   2. Archivos sueltos de más de un día: quedaron en la carpeta pero ninguna inscripción los referencia.
// No toca los comprobantes aprobados ni los que esperan revisión.
//
// Uso:
//   node scripts/limpiar-comprobantes.mjs                 muestra qué borraría, sin borrar nada
//   node scripts/limpiar-comprobantes.mjs --aplicar       borra
//   node scripts/limpiar-comprobantes.mjs --dias 60       cambia los días (por defecto 30)
// Lee las credenciales y COMPROBANTES_DIR desde .env, igual que migrate-inscripciones.mjs.
import { existsSync, readFileSync } from "fs";
import { readdir, stat, unlink } from "fs/promises";
import path from "path";
import { pathToFileURL } from "url";

// Solo se tocan archivos con el nombre que genera la subida: <token>-<ms>-<8 hex>.<ext>
const NOMBRE = /^[0-9a-f-]{36}-\d{10,}-[0-9a-f]{8}\.(jpg|png|webp|pdf)$/;
const DIA = 24 * 60 * 60 * 1000;

/**
 * `db`: { rechazados(antesDe), soltar(id, archivo), referenciados() }.
 *  - rechazados(antesDe: Date) -> [{ id, archivo }] rechazadas con archivo, revisadas antes de esa fecha.
 *  - soltar(id, archivo) -> true si la inscripción seguía rechazada con ese archivo y quedó sin él.
 *  - referenciados() -> nombres de archivo que alguna inscripción referencia.
 */
export async function limpiar({ db, dir, dias = 30, aplicar = false, ahora = Date.now(), log = console.log }) {
  const resumen = { rechazados: 0, sueltos: 0, errores: 0 };
  const borrar = async (nombre) => {
    try {
      await unlink(path.join(dir, nombre));
    } catch (error) {
      if (error?.code !== "ENOENT") {
        resumen.errores++;
        log(`  no se pudo borrar un archivo (${error?.code || error?.name})`);
      }
    }
  };

  // 1. Rechazados y abandonados. Primero se suelta en la base (con condición) y recién después se borra el archivo:
  //    si el alumno subió otro o lo aprobaron en el medio, no se toca nada.
  const viejos = (await db.rechazados(new Date(ahora - dias * DIA))).filter((r) => NOMBRE.test(r.archivo));
  for (const r of viejos) {
    if (aplicar) {
      if (!(await db.soltar(r.id, r.archivo))) continue;
      await borrar(r.archivo);
    }
    resumen.rechazados++;
  }
  log(`Comprobantes rechazados hace más de ${dias} días: ${resumen.rechazados} ${aplicar ? "borrados" : "para borrar"}.`);

  // 2. Archivos sueltos. Se espera un día para no pisar una subida que todavía se está asentando.
  let enCarpeta = [];
  try {
    enCarpeta = await readdir(dir);
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
  const usados = new Set(await db.referenciados());
  for (const nombre of enCarpeta) {
    if (!NOMBRE.test(nombre) || usados.has(nombre)) continue;
    const info = await stat(path.join(dir, nombre)).catch(() => null);
    if (!info?.isFile() || info.mtimeMs > ahora - DIA) continue;
    if (aplicar) await borrar(nombre);
    resumen.sueltos++;
  }
  log(`Archivos sueltos de más de un día: ${resumen.sueltos} ${aplicar ? "borrados" : "para borrar"}.`);
  if (!aplicar && (resumen.rechazados || resumen.sueltos)) log("No se borró nada. Para borrar, agregá --aplicar.");
  return resumen;
}

function loadEnv(archivo) {
  const env = {};
  for (const line of readFileSync(archivo, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in env)) env[key] = value; // la primera aparición gana
  }
  return env;
}

async function main() {
  const args = process.argv.slice(2);
  const aplicar = args.includes("--aplicar");
  const iDias = args.indexOf("--dias");
  const dias = iDias === -1 ? 30 : Number(args[iDias + 1]);
  if (!Number.isFinite(dias) || dias < 1) throw new Error("--dias tiene que ser un número de días, de 1 en adelante.");

  // Mismo criterio que la app: las variables del entorno pisan a las de .env.
  const env = { ...(existsSync(".env") ? loadEnv(".env") : {}), ...process.env };
  const dir = env.COMPROBANTES_DIR || path.join(process.cwd(), ".data", "comprobantes");
  const { default: mysql } = await import("mysql2/promise");
  // timezone "Z": Sequelize guarda las fechas en UTC y así se comparan en UTC.
  const conn = await mysql.createConnection({ host: env.DB_HOST, user: env.DB_USER, password: env.DB_PASS, database: env.DB_NAME, port: Number(env.DB_PORT) || 3306, timezone: "Z" });
  const db = {
    rechazados: async (antesDe) =>
      (
        await conn.query(
          "SELECT id, comprobante_archivo AS archivo FROM inscripciones WHERE estado = 'rechazada' AND comprobante_archivo IS NOT NULL AND COALESCE(revisado_at, comprobante_subido_at, created_at) < ?",
          [antesDe]
        )
      )[0],
    soltar: async (id, archivo) =>
      (
        await conn.query("UPDATE inscripciones SET comprobante_archivo = NULL, comprobante_tipo = NULL WHERE id = ? AND estado = 'rechazada' AND comprobante_archivo = ?", [
          id,
          archivo,
        ])
      )[0].affectedRows === 1,
    referenciados: async () => (await conn.query("SELECT comprobante_archivo AS archivo FROM inscripciones WHERE comprobante_archivo IS NOT NULL"))[0].map((f) => f.archivo),
  };
  try {
    console.log(`Base: ${env.DB_NAME} en ${env.DB_HOST} · carpeta: ${dir}${aplicar ? "" : " · simulación"}`);
    await limpiar({ db, dir, dias, aplicar });
  } finally {
    await conn.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error("No se pudo limpiar:", error?.code || error?.message);
    process.exit(1);
  });
}
