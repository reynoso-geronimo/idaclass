import { cookies, headers } from "next/headers";
import { getToken } from "next-auth/jwt";

/**
 * Quién puede ver las inscripciones y sus comprobantes en el backoffice. Hacen falta las dos cosas:
 *  1. Haber iniciado sesión CON GOOGLE y que Google haya verificado el email. Una cuenta creada con email y
 *     contraseña no alcanza: el registro no comprueba que el email sea de quien lo escribe, así que cualquiera
 *     podría registrarse con un email de la lista.
 *  2. Que ese email esté en BACKOFFICE_EMAILS (lista separada por comas, en .env). Sin esa variable, nadie entra.
 * El proveedor y la verificación los guarda el callback `jwt` de app/api/auth/[...nextauth]/route.js al iniciar
 * sesión; una sesión abierta antes de ese cambio no los tiene y hay que volver a entrar.
 * Devuelve el email autorizado o null.
 */
export async function emailBackoffice() {
  const permitidos = (process.env.BACKOFFICE_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (!permitidos.length) return null;

  let token;
  try {
    token = await getToken({ req: { cookies: await cookies(), headers: await headers() } });
  } catch {
    return null;
  }
  if (!token || token.provider !== "google" || token.email_verified !== true) return null;
  const email = typeof token.email === "string" ? token.email.toLowerCase() : "";
  return email && permitidos.includes(email) ? email : null;
}
