import { getServerSession } from "next-auth";

/**
 * Quién puede ver las inscripciones y sus comprobantes en el backoffice: una sesión iniciada cuyo email esté en
 * BACKOFFICE_EMAILS (lista separada por comas, en .env). Sin esa variable, nadie entra.
 * Devuelve el email autorizado o null.
 */
export async function emailBackoffice() {
  const permitidos = (process.env.BACKOFFICE_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (!permitidos.length) return null;
  const session = await getServerSession();
  const email = session?.user?.email?.toLowerCase();
  return email && permitidos.includes(email) ? email : null;
}
