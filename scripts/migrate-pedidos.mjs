// Migración puntual: crea la tabla `pedidos` (models/Pedido.js) si no existe. Es idempotente.
// Hay que correrla ANTES de unir a main el checkout sin cuenta: sin la tabla no se puede iniciar ningún pago, y la
// copia del sitio en Vercel se actualiza sola con cada merge.
// También hay que definir BACKOFFICE_EMAILS en el .env del servidor (emails de Google del equipo, separados por
// coma): sin eso nadie puede ver los pedidos en /backoffice/pedidos.
// Uso, desde la carpeta del sitio: node scripts/migrate-pedidos.mjs
//
// Como `registros_evento`, Strapi no la conoce: con `forceMigration` activo la borraría al arrancar.
import nextEnv from "@next/env";
import mysql from "mysql2/promise";

// La misma base que usa el sitio: lee los .env como Next y se conecta como lib/sequelize.js.
nextEnv.loadEnvConfig(process.cwd());
const { DB_HOST, DB_USER, DB_PASS, DB_NAME } = process.env;
const conn = await mysql.createConnection({ host: DB_HOST, user: DB_USER, password: DB_PASS, database: DB_NAME });

try {
  console.log(`Base: ${DB_NAME} en ${DB_HOST}`);
  const [existe] = await conn.query("SHOW TABLES LIKE 'pedidos'");
  if (existe.length > 0) {
    console.log("OK: la tabla pedidos ya existia, sin cambios.");
  } else {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS pedidos (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        external_payment_id VARCHAR(36) NOT NULL UNIQUE,
        descripcion VARCHAR(255) NOT NULL,
        pago_modalidad VARCHAR(255) NOT NULL,
        monto DECIMAL(10,2) NOT NULL,
        nombre VARCHAR(255) NOT NULL,
        apellido VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        telefono VARCHAR(20) NOT NULL,
        dni VARCHAR(20) NOT NULL,
        fecha_nacimiento DATE NOT NULL,
        pais VARCHAR(255) NOT NULL,
        estado_provincia VARCHAR(255) NOT NULL,
        localidad VARCHAR(255) NOT NULL,
        direccion VARCHAR(255) NOT NULL,
        user_id INT UNSIGNED NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) DEFAULT CHARSET=utf8mb4
    `);
    console.log("OK: tabla pedidos creada.");
  }
  const [desc] = await conn.query("SHOW COLUMNS FROM pedidos");
  console.log("Columnas actuales en pedidos:", desc.map(c => c.Field).join(", "));
} finally {
  await conn.end();
}
