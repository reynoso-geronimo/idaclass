"use client";

import { DataTableColumnHeader } from "../data-table-column-header";

const pesos = monto => `$ ${monto.toLocaleString("es-AR")}`;

// `valor` recibe el dato de la columna y devuelve lo que se muestra; sin él, se muestra tal cual.
const columna = (accessorKey, titulo, valor) => ({
  accessorKey,
  header: ({ column }) => <DataTableColumnHeader column={column} title={titulo} />,
  ...(valor && { cell: ({ getValue }) => valor(getValue()) }),
});

export const columns = [
  columna("created_at", "Fecha", fecha =>
    new Date(fecha).toLocaleString("es-AR", {
      dateStyle: "short",
      timeStyle: "short",
      hourCycle: "h23", // con "a. m." y "p. m." el servidor y el navegador escriben distinto los espacios
      timeZone: "America/Argentina/Buenos_Aires",
    })
  ),
  // Lo que cobró Nave. En "Pago en cuotas" es una sola cuota.
  columna("cobrado", "Cobrado", monto => (monto === null ? "Sin confirmar" : pesos(monto))),
  columna("nombre", "Nombre"),
  columna("apellido", "Apellido"),
  columna("email", "Email"),
  columna("telefono", "Teléfono"),
  columna("dni", "DNI"),
  columna("descripcion", "Curso"),
  columna("pago_modalidad", "Forma de pago"),
  columna("monto", "Monto", pesos),
  columna("user_id", "Cuenta", id => id ?? "Sin cuenta"),
  columna("fecha_nacimiento", "Nacimiento"),
  columna("pais", "País"),
  columna("estado_provincia", "Provincia"),
  columna("localidad", "Localidad"),
  columna("direccion", "Dirección"),
  columna("external_payment_id", "external_payment_id"), // con el mismo título que en VENTAS, para buscarlo ahí
];
