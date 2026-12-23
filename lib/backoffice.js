// Permiso y consultas del backoffice.
// No puede ser un archivo "use server" (como app/actions.jsx): sus funciones quedarían publicadas como acciones
// del servidor, que se pueden llamar con un POST sin pasar por ninguna página.
import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { getToken } from "next-auth/jwt";
import Contacto from "@/models/Contacto";
import RegistroEvento from "@/models/RegistroEvento";
import User from "@/models/User";
import Venta from "@/models/Venta";

// Entra quien inició sesión con Google con un email de BACKOFFICE_EMAILS (separados por coma). Con contraseña no
// alcanza, porque el registro no verifica que el email sea de esa persona. Sin esa variable no entra nadie.
// `token.google` lo anota el callback jwt de app/api/auth/[...nextauth]/route.js.
export const getAcceso = cache(async () => {
  const token = await getToken({ req: { cookies: await cookies(), headers: await headers() } });
  const email = token?.google ? token.email : undefined;
  const permitidos = (process.env.BACKOFFICE_EMAILS ?? "").split(",").map(permitido => permitido.trim().toLowerCase());
  return { email, permitido: Boolean(email) && permitidos.includes(email.toLowerCase()) };
});

// Cada página pide el permiso para saber qué mostrar, y cada consulta lo vuelve a exigir: si una página nueva se
// olvida de pedirlo, da error en vez de mostrar los datos.
async function consultar(modelo, opciones) {
  const { permitido } = await getAcceso();
  if (!permitido) throw new Error("Consulta del backoffice sin permiso");
  return modelo.findAll({ ...opciones, raw: true });
}

// Todo lo que se devuelve acá viaja al navegador, así que van solo las columnas que muestra o exporta cada tabla.
export const getUsuarios = () =>
  consultar(User, {
    attributes: ["id", "username", "email", "telefono", "dni", "pais", "estado_provincia", "localidad", "direccion"],
  });

export const getVentas = () =>
  consultar(Venta, {
    attributes: [
      "id",
      "descripcion",
      "monto",
      "pago_modalidad",
      "payment_id",
      "payment_id_paypal",
      "payment_id_nave",
      "external_payment_id",
      "payment_code",
      "user_id",
    ],
  });

export const getContactos = () =>
  consultar(Contacto, {
    attributes: [
      "id",
      "nombre",
      "apellido",
      "email",
      "telefono",
      "curso",
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
    ],
  });

export const getRegistrosEvento = () =>
  consultar(RegistroEvento, {
    attributes: ["id", "nombre", "apellido", "email", "telefono", "created_at"],
    order: [["created_at", "DESC"]],
  });
