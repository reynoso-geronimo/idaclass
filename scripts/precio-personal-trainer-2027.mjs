// Cambio puntual: precio de la preventa 2027 de Personal Trainer (modalidad presencial).
// Deja precio_presencial en 1.120.000 y cuotas en 7 en `cursos_formacions`, para que el checkout
// (que aplica 25 % a presencial) cobre lo que muestra la landing /personal-trainer:
//   pago total 1.120.000 - 25 % = 840.000 · cuota 1.120.000 / 7 - 25 % = 120.000
//
// Uso (lee las credenciales desde .env, igual que migrate-nave-column.mjs):
//   node scripts/precio-personal-trainer-2027.mjs             -> solo muestra los valores actuales y lo que cambiaría
//   node scripts/precio-personal-trainer-2027.mjs --aplicar   -> escribe el cambio
// Es idempotente: si ya está en esos valores, no cambia nada.
import { readFileSync } from "fs";
import mysql from "mysql2/promise";

const CURSO = "Personal Trainer";
const NUEVO = { precio_presencial: 1120000, cuotas: 7 };
const aplicar = process.argv.includes("--aplicar");

function loadEnv(path) {
  const env = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in env)) env[key] = value; // la primera aparición gana
  }
  return env;
}

// Lo mismo que hace el checkout (lib/utils.js, calcularPreciosCurso con 25 % para presencial).
const cobra = ({ precio_presencial, cuotas }) => ({
  total: Math.round(precio_presencial * 0.75),
  cuota: Math.floor((precio_presencial / cuotas) * 0.75),
});
const pesos = (n) => "$" + Number(n).toLocaleString("es-AR");

const env = loadEnv(".env");

const conn = await mysql.createConnection({
  host: env.DB_HOST,
  user: env.DB_USER,
  password: env.DB_PASS,
  database: env.DB_NAME,
  port: Number(env.DB_PORT) || 3306,
});

try {
  console.log(`Base: ${env.DB_NAME} en ${env.DB_HOST}`);
  const [filas] = await conn.query("SELECT id, nombre, precio_presencial, cuotas FROM cursos_formacions WHERE nombre = ?", [CURSO]);
  if (filas.length === 0) {
    console.error(`No hay ningún curso con nombre "${CURSO}" en cursos_formacions. No se cambió nada.`);
    process.exitCode = 1;
  } else {
    // Puede haber más de una fila con el mismo nombre (p. ej. borrador y publicado): se muestran y se actualizan todas.
    for (const f of filas) {
      const hoy = f.precio_presencial && f.cuotas ? cobra(f) : null;
      console.log(
        `Actual  id ${f.id}: precio_presencial ${f.precio_presencial}, cuotas ${f.cuotas}` +
          (hoy ? ` -> el checkout cobra ${pesos(hoy.total)} o ${f.cuotas} x ${pesos(hoy.cuota)}` : "")
      );
    }
    const despues = cobra(NUEVO);
    console.log(
      `Nuevo:  precio_presencial ${NUEVO.precio_presencial}, cuotas ${NUEVO.cuotas}` +
        ` -> el checkout cobra ${pesos(despues.total)} o ${NUEVO.cuotas} x ${pesos(despues.cuota)}`
    );

    const yaEsta = filas.every((f) => f.precio_presencial === NUEVO.precio_presencial && f.cuotas === NUEVO.cuotas);
    if (yaEsta) {
      console.log("OK: ya estaba en esos valores, sin cambios.");
    } else if (!aplicar) {
      console.log("Simulación: no se escribió nada. Para aplicar el cambio, correr de nuevo con --aplicar.");
    } else {
      const [res] = await conn.query("UPDATE cursos_formacions SET precio_presencial = ?, cuotas = ? WHERE nombre = ?", [
        NUEVO.precio_presencial,
        NUEVO.cuotas,
        CURSO,
      ]);
      console.log(`OK: ${res.changedRows} fila(s) actualizada(s).`);
      const [ahora] = await conn.query("SELECT id, precio_presencial, cuotas FROM cursos_formacions WHERE nombre = ?", [CURSO]);
      for (const f of ahora) console.log(`Quedó   id ${f.id}: precio_presencial ${f.precio_presencial}, cuotas ${f.cuotas}`);
    }
  }
} finally {
  await conn.end();
}
