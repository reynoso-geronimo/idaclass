"use server";

import { randomUUID } from "crypto";
import { armarCompra, cuentaDelInvitado, usuarioDeLaSesion } from "@/lib/compra";
import { createNavePaymentRequest } from "@/lib/nave";
import { esquemaCompra, esquemaInvitado } from "./esquema";

/**
 * Guarda los datos en la cuenta de quien compra y crea la intención de pago en Nave.
 * Devuelve { url } para ir a pagar, o { error } para mostrar.
 * La venta queda en la cuenta con la que ingresó. Si no ingresó, en la de su email, que se crea si no existe.
 * Del navegador solo se toma qué curso es y lo que la persona completó: el precio y la cuenta se resuelven acá.
 *  - cuenta: el email de la cuenta en la que la página dijo que iba a quedar la compra, si dijo alguna.
 */
export async function iniciarCompra(curso, formData, cuenta) {
  try {
    const [compra, usuario] = await Promise.all([armarCompra(curso), usuarioDeLaSesion()]);
    // En otra pestaña pudo cerrar la sesión, y la compra no quedaría en la cuenta que dice la página. O pudo ingresar
    // otra persona: la compra no puede ir a su cuenta ni cambiarle los datos.
    if (cuenta && usuario?.email !== cuenta) {
      return { error: "Tu sesión cambió. Actualizá la página y probá de nuevo." };
    }

    const datos = (usuario ? esquemaCompra : esquemaInvitado).safeParse(formData).data;
    const pago = compra?.pagos.find(p => p.modalidad === datos?.pagoModalidad);
    // Los datos ya los validó el formulario: si algo no sirve, es que el curso cambió con la página abierta.
    if (!pago) return { error: "Actualizá la página y probá de nuevo." };

    // Antes de mandar a pagar: si no se puede guardar quién compra, no se cobra.
    const nombre = `${datos.nombre} ${datos.apellido}`;
    const perfil = {
      username: nombre.slice(0, 255),
      given_name: datos.nombre,
      family_name: datos.apellido,
      pais: datos.pais,
      estado_provincia: datos.estadoprovincia,
      localidad: datos.localidad,
      direccion: datos.direccion,
      telefono: datos.telefono,
      dni: datos.dni,
      dob: new Date(datos.dob),
    };
    const comprador = await (usuario ? usuario.update(perfil) : cuentaDelInvitado(datos.email, perfil));

    const intencion = await createNavePaymentRequest({
      // external_payment_id: identificador propio que Nave devuelve en la notificación
      // (máximo 36 caracteres; un UUID ocupa exactamente 36).
      externalPaymentId: randomUUID(),
      amount: pago.monto,
      // El nombre y la descripción del producto viajan en la notificación y nos
      // permiten reconstruir la venta en el webhook (descripción => pago_modalidad).
      productName: `${compra.nombre} - ${compra.modalidad} - ${compra.tipo}`,
      productDescription: pago.modalidad,
      buyer: {
        user_id: String(comprador.id),
        name: nombre,
        user_email: comprador.email,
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
