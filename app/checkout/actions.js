"use server";

import { randomUUID } from "crypto";
import { armarCompra, usuarioDeLaSesion } from "@/lib/compra";
import { createNavePaymentRequest } from "@/lib/nave";
import Pedido from "@/models/Pedido";
import { esquemaCompra } from "./esquema";

/**
 * Guarda el pedido y crea la intención de pago en Nave. Devuelve { url } para ir a pagar, o { error } para mostrar.
 * No hace falta tener cuenta. Si hay sesión, la venta queda asociada a ese usuario.
 * Del navegador solo se toma qué curso es y lo que la persona completó: el precio y el usuario se resuelven acá.
 *  - cuenta: el email de la cuenta en la que la página dijo que iba a quedar la compra, si dijo alguna.
 */
export async function iniciarCompra(curso, formData, cuenta) {
  try {
    const compra = await armarCompra(curso);
    const datos = esquemaCompra.safeParse(formData).data;
    const pago = compra?.pagos.find(p => p.modalidad === datos?.pagoModalidad);
    if (!pago) return { error: "Revisá tus datos y probá de nuevo." };

    const usuario = await usuarioDeLaSesion();
    // En otra pestaña pudo cerrar la sesión, y la compra no quedaría en la cuenta que dice la página. O pudo ingresar
    // otra persona: la compra no puede ir a su cuenta ni cambiarle los datos.
    if (cuenta && usuario?.email !== cuenta) {
      return { error: "Tu sesión cambió. Actualizá la página y probá de nuevo." };
    }
    const domicilio = {
      pais: datos.pais,
      estado_provincia: datos.estadoprovincia,
      localidad: datos.localidad,
      direccion: datos.direccion,
    };
    if (usuario) {
      await usuario.update({ ...domicilio, telefono: datos.telefono, dni: datos.dni, dob: new Date(datos.dob) });
    }

    // external_payment_id: identificador propio que Nave devuelve en la notificación
    // (máximo 36 caracteres; un UUID ocupa exactamente 36).
    const externalPaymentId = randomUUID();
    const descripcion = `${compra.nombre} - ${compra.modalidad} - ${compra.tipo}`;

    // Antes de mandar a pagar: si no se puede guardar quién compra, no se cobra.
    await Pedido.create({
      external_payment_id: externalPaymentId,
      descripcion,
      pago_modalidad: pago.modalidad,
      monto: pago.monto,
      nombre: datos.nombre,
      apellido: datos.apellido,
      email: datos.email,
      telefono: datos.telefono,
      dni: datos.dni,
      fecha_nacimiento: datos.dob,
      ...domicilio,
      user_id: usuario?.id ?? null,
    });

    const intencion = await createNavePaymentRequest({
      externalPaymentId,
      amount: pago.monto,
      // El nombre y la descripción del producto viajan en la notificación y nos
      // permiten reconstruir la venta en el webhook (descripción => pago_modalidad).
      productName: descripcion,
      productDescription: pago.modalidad,
      buyer: {
        ...(usuario && { user_id: String(usuario.id) }),
        name: `${datos.nombre} ${datos.apellido}`,
        user_email: datos.email,
        doc_type: "DNI",
        doc_number: datos.dni,
        billing_address: {
          street_1: datos.direccion,
          city: datos.localidad,
          region: datos.estadoprovincia,
          country: "AR",
        },
      },
      callbackUrl: `${process.env.NAVE_BACK_URL || process.env.NEXTAUTH_URL}/gracias-compra`,
    });
    if (!intencion?.checkout_url) throw new Error("Nave no devolvió checkout_url");
    return { url: intencion.checkout_url };
  } catch (error) {
    // Solo el mensaje: el error completo de la base incluye los datos de la persona.
    console.error("No se pudo iniciar la compra:", error?.message);
    return { error: "No pudimos iniciar el pago. Probá de nuevo en unos minutos." };
  }
}
