// Migración puntual: crea la tabla `inscripciones` (checkout sin registro de la preventa 2027) o, si ya existe,
// le agrega las columnas que le falten. Idempotente: se puede correr las veces que haga falta.
// Uso: node scripts/migrate-inscripciones.mjs   (lee las credenciales desde .env, igual que migrate-nave-column.mjs)
import { readFileSync } from "fs";
import mysql from "mysql2/promise";

function loadEnv(path) {
  const env = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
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

const env = loadEnv(".env");

const conn = await mysql.createConnection({
  host: env.DB_HOST,
  user: env.DB_USER,
  password: env.DB_PASS,
  database: env.DB_NAME,
  port: Number(env.DB_PORT) || 3306,
});

// Tiene que coincidir con models/Inscripcion.js.
const DDL = `
CREATE TABLE IF NOT EXISTS inscripciones (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  token VARCHAR(36) NOT NULL UNIQUE,
  envio_id VARCHAR(36) NULL,
  curso VARCHAR(120) NOT NULL,
  sede_id VARCHAR(80) NOT NULL,
  sede_nombre VARCHAR(160) NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL,
  telefono VARCHAR(30) NOT NULL,
  dni VARCHAR(20) NOT NULL,
  medio VARCHAR(20) NOT NULL,
  plan VARCHAR(20) NOT NULL,
  cuota DECIMAL(12,2) NOT NULL,
  beneficio DECIMAL(12,2) NOT NULL,
  monto_total DECIMAL(12,2) NOT NULL,
  monto_hoy DECIMAL(12,2) NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'pendiente_pago',
  external_payment_id VARCHAR(36) NULL,
  payment_id_nave VARCHAR(255) NULL,
  checkout_url VARCHAR(600) NULL,
  a_revisar_desde DATETIME NULL,
  comprobante_archivo VARCHAR(255) NULL,
  comprobante_tipo VARCHAR(60) NULL,
  comprobante_subido_at DATETIME NULL,
  revisado_por VARCHAR(190) NULL,
  revisado_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE INDEX uq_inscripciones_envio (envio_id),
  INDEX idx_inscripciones_external (external_payment_id),
  INDEX idx_inscripciones_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

// Columnas agregadas después de la primera versión de la tabla: si la tabla ya existía sin ellas, se suman.
const AGREGADAS = {
  envio_id: "ADD COLUMN envio_id VARCHAR(36) NULL AFTER token, ADD UNIQUE INDEX uq_inscripciones_envio (envio_id)",
  checkout_url: "ADD COLUMN checkout_url VARCHAR(600) NULL AFTER payment_id_nave",
  a_revisar_desde: "ADD COLUMN a_revisar_desde DATETIME NULL AFTER checkout_url",
};

try {
  console.log(`Base: ${env.DB_NAME} en ${env.DB_HOST}`);
  const [antes] = await conn.query("SHOW TABLES LIKE 'inscripciones'");
  await conn.query(DDL);
  console.log(antes.length ? "La tabla inscripciones ya existía." : "OK: tabla inscripciones creada.");

  const columnas = async () => (await conn.query("SHOW COLUMNS FROM inscripciones"))[0].map((c) => c.Field);
  const tiene = await columnas();
  for (const [columna, cambio] of Object.entries(AGREGADAS)) {
    if (tiene.includes(columna)) continue;
    await conn.query(`ALTER TABLE inscripciones ${cambio}`);
    console.log(`OK: columna ${columna} agregada.`);
  }
  // Lo que ya estaba esperando revisión entra a la cola con la fecha que tenía.
  const [puestas] = await conn.query(
    "UPDATE inscripciones SET a_revisar_desde = COALESCE(comprobante_subido_at, created_at) WHERE a_revisar_desde IS NULL AND estado IN ('comprobante_recibido', 'pago_a_revisar')"
  );
  if (puestas.affectedRows) console.log(`OK: ${puestas.affectedRows} inscripciones en revisión quedaron con su fecha de entrada a la cola.`);
  console.log("Columnas:", (await columnas()).join(", "));
} finally {
  await conn.end();
}
