// Quién puede ver el backoffice: quien inició sesión con Google con un email de BACKOFFICE_EMAILS (separados por
// coma). Con contraseña no alcanza, porque el registro no verifica que el email sea de esa persona. Sin esa variable
// no entra nadie. `token.google` lo anota el callback jwt de app/api/auth/[...nextauth]/route.js.
import "server-only";
import { cookies, headers } from "next/headers";
import { getToken } from "next-auth/jwt";

// Devuelve el email de quien tiene permiso, o null.
export async function emailBackoffice() {
  const token = await getToken({ req: { cookies: await cookies(), headers: await headers() } });
  const email = token?.google && token.email?.toLowerCase();
  const permitidos = (process.env.BACKOFFICE_EMAILS ?? "").split(",").map(permitido => permitido.trim().toLowerCase());
  return email && permitidos.includes(email) ? email : null;
}
