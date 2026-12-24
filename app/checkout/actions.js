"use server";

import { randomUUID } from "crypto";
import { armarCompra, cuentaDelInvitado, usuarioDeLaSesion } from "@/lib/compra";
import { createNavePaymentRequest } from "@/lib/nave";
import Contacto from "@/models/Contacto";
import { esquemaCompra, esquemaInvitado } from "./esquema";

/**
 * Guarda los datos en la cuenta de quien compra y crea la intención de pago en Nave.
 * Devuelve { url } para ir a pagar, o { error } para mostrar.
 * La venta queda en la cuenta con la que ingresó. Si no ingresó, en la de su email, que se crea si no existe.
 * Del navegador solo se toma qué curso es y lo que la persona completó: el precio y la cuenta se resuelven acá.
 *  - visto: lo que mostraba la página al tocar el botón: { cuenta, pago }, el email con el que ingresó (si ingresó) y la
 *    forma de pago que eligió, con su precio. Solo se compara: si ya no es así, tiene que verlo antes de pagar.
 */
export async function iniciarCompra(curso, formData, visto) {
  try {
    const [compra, usuario] = await Promise.all([armarCompra(curso), usuarioDeLaSesion()]);
    // En otra pestaña pudo ingresar, salir o cambiar de cuenta: la compra no puede ir a una que la página no nombra, ni
    // cambiarle los datos.
    if ((usuario?.email ?? null) !== (visto?.cuenta ?? null)) {
      return { error: "Tu sesión cambió. Actualizá la página y probá de nuevo." };
    }

    const datos = (usuario ? esquemaCompra : esquemaInvitado).safeParse(formData).data;
    const pago = compra?.pagos.find(
      ({ modalidad, titulo, monto }) =>
        modalidad === datos?.pagoModalidad && titulo === visto?.pago?.titulo && monto === visto.pago.monto
    );
    // Los datos ya los validó el formulario: si algo no sirve, es que el curso cambió con la página abierta.
    if (!pago) return { error: "El curso o su precio cambiaron. Actualizá la página y probá de nuevo." };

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
    const producto = `${compra.nombre} - ${compra.modalidad} - ${compra.tipo}`;
    // La cuenta guarda los datos de una sola compra, y otra con ese email los puede cambiar antes de que se confirme este
    // pago. Por eso quién hizo cada una queda también como contacto (CAMPAÑA, en el backoffice), sin repetir una fila
    // igual, y el pago lleva su número: en VENTAS, el external_payment_id "contacto-123-…" es el ID 123 de CAMPAÑA.
    const quien = {
      nombre: datos.nombre,
      apellido: datos.apellido,
      email: usuario?.email ?? datos.email,
      telefono: datos.telefono,
      curso: producto,
    };
    const contacto = (await Contacto.findOne({ where: quien })) ?? (await Contacto.create(quien));
    const comprador = await (usuario ? usuario.update(perfil) : cuentaDelInvitado(datos.email, perfil));

    const intencion = await createNavePaymentRequest({
      // external_payment_id: identificador propio, distinto en cada intento, que Nave devuelve en la notificación
      // (máximo 36 caracteres: del UUID entra una parte).
      externalPaymentId: `contacto-${contacto.id}-${randomUUID()}`.slice(0, 36),
      amount: pago.monto,
      // El nombre y la descripción del producto viajan en la notificación y nos
      // permiten reconstruir la venta en el webhook (descripción => pago_modalidad).
      productName: producto,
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
