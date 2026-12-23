import { cookies, headers } from "next/headers";
import { getToken } from "next-auth/jwt";
import User from "@/models/User";

/**
 * Usuario con sesión iniciada, verificado en el servidor con la cookie de NextAuth (no con lo que mande el
 * navegador). Devuelve { id } o null si no hay sesión. Nunca falla: sin sesión, sin base o con una cookie
 * inválida, el checkout sigue como anónimo.
 */
export async function usuarioSesion() {
  try {
    const token = await getToken({ req: { cookies: await cookies(), headers: await headers() } });
    const email = typeof token?.email === "string" ? token.email : "";
    if (!email) return null;
    const usuario = await User.findOne({ where: { email }, attributes: ["id"] });
    return usuario ? { id: usuario.id } : null;
  } catch {
    return null;
  }
}
