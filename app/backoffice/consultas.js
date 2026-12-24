// Consultas de las tablas del backoffice.
// No puede ser un archivo "use server" (como app/actions.jsx): sus funciones quedarían publicadas como acciones
// del servidor, que se pueden llamar con un POST sin pasar por ninguna página.
import "server-only";
import { notFound } from "next/navigation";
import { emailBackoffice } from "@/lib/backoffice";
import Contacto from "@/models/Contacto";
import RegistroEvento from "@/models/RegistroEvento";
import User from "@/models/User";
import Venta from "@/models/Venta";

// Este control es el que cuida los datos: sin permiso, ninguna consulta llega a la base.
async function consultar(modelo, opciones) {
  if (!(await emailBackoffice())) notFound();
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
