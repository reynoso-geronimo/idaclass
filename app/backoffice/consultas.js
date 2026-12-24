// Consultas de las tablas del backoffice.
// No puede ser un archivo "use server" (como app/actions.jsx): sus funciones quedarían publicadas como acciones
// del servidor, que se pueden llamar con un POST sin pasar por ninguna página.
import "server-only";
import { notFound } from "next/navigation";
import { emailBackoffice } from "@/lib/backoffice";
import Contacto from "@/models/Contacto";
import Pedido from "@/models/Pedido";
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

// Quién compró, con o sin cuenta. `cobrado` es lo que se pagó, o null si no hay una venta de ese pedido.
export async function getPedidos() {
  const [pedidos, ventas] = await Promise.all([
    consultar(Pedido, {
      attributes: [
        "created_at",
        "nombre",
        "apellido",
        "email",
        "telefono",
        "dni",
        "descripcion",
        "pago_modalidad",
        "monto",
        "user_id",
        "fecha_nacimiento",
        "pais",
        "estado_provincia",
        "localidad",
        "direccion",
        "external_payment_id",
      ],
      order: [["id", "DESC"]],
    }),
    consultar(Venta, { attributes: ["external_payment_id", "monto"] }),
  ]);
  const cobrado = new Map(ventas.map(venta => [venta.external_payment_id, Number(venta.monto)]));
  return pedidos.map(pedido => ({
    ...pedido,
    monto: Number(pedido.monto),
    cobrado: cobrado.get(pedido.external_payment_id) ?? null,
  }));
}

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
