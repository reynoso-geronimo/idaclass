"use server";

import { randomUUID } from "crypto";
import { armarCompra, cuentaDelInvitado, usuarioDeLaSesion } from "@/lib/compra";
import { createNavePaymentRequest } from "@/lib/nave";
import Contacto from "@/models/Contacto";
import Venta from "@/models/Venta";
import { esquemaCompra, esquemaInvitado } from "./esquema";

const pesos = monto => `$ ${monto.toLocaleString("es-AR")}`;

/**
 * Guarda los datos en la cuenta de quien compra y crea la intención de pago en Nave.
 * Devuelve { url } para ir a pagar, { transferencia } con lo que tiene que transferir, o { error } para mostrar.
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
      opcion =>
        opcion.modalidad === datos?.pagoModalidad &&
        opcion.medio === datos.medio &&
        JSON.stringify(opcion) === JSON.stringify(visto?.pago)
    );
    // Los datos ya los validó el formulario: si algo no sirve, es que el curso cambió con la página abierta.
    if (!pago) return { error: "El curso o su precio cambiaron. Actualizá la página y probá de nuevo." };

    // Antes de mandar a pagar: si no se puede guardar quién compra, no se cobra.
    const nombre = `${datos.nombre} ${datos.apellido}`;
    const perfil = {
      username: nombre.slice(0, 255),
      given_name: datos.nombre,
      family_name: datos.apellido,
      telefono: datos.telefono,
      dni: datos.dni,
    };
    const producto = `${compra.nombre} - ${compra.modalidad} - ${compra.tipo}`;
    const transfiere = pago.medio === "transferencia";
    const parte = pago.cuotas ? `cuota 1 de ${pago.cuotas}` : "curso completo";
    // La cuenta guarda los datos de una sola compra, y otra con ese email los puede cambiar antes de que se confirme este
    // pago. Por eso quién hizo cada una queda también como contacto (CAMPAÑA, en el backoffice), sin repetir una fila
    // igual, y el pago lleva su número: en VENTAS, el external_payment_id "contacto-123-…" es el ID 123 de CAMPAÑA (en una
    // transferencia, "contacto-123").
    const quien = {
      nombre: datos.nombre,
      apellido: datos.apellido,
      email: usuario?.email ?? datos.email,
      telefono: datos.telefono,
      curso: transfiere ? `${producto} - TRANSFERENCIA de ${pesos(pago.monto)} (${parte})` : producto,
    };
    const contacto = (await Contacto.findOne({ where: quien })) ?? (await Contacto.create(quien));
    const comprador = await (usuario ? usuario.update(perfil) : cuentaDelInvitado(datos.email, perfil));
    const modalidad = pago.descuento
      ? `${pago.modalidad} (${pago.descuento.porciento} % menos en la primera cuota)`
      : pago.modalidad;

    if (transfiere) {
      const { monto, cuotas, valor, meses } = pago;
      // La venta queda anotada antes de cobrarse, como pendiente: administración la confirma con el comprobante. Quien
      // vuelve a mandar la misma inscripción no la duplica.
      const external_payment_id = `contacto-${contacto.id}`;
      if (!(await Venta.findOne({ where: { external_payment_id } }))) {
        await Venta.create({
          external_payment_id,
          descripcion: producto,
          monto,
          pago_modalidad: `Transferencia pendiente - ${modalidad}`,
          user_id: comprador.id,
        });
      }
      return {
        transferencia: { inscripcion: contacto.id, curso: compra.nombre, sede: compra.lugar, monto, cuotas, valor, meses },
      };
    }

    const intencion = await createNavePaymentRequest({
      // external_payment_id: identificador propio, distinto en cada intento, que Nave devuelve en la notificación
      // (máximo 36 caracteres: del UUID entra una parte).
      externalPaymentId: `contacto-${contacto.id}-${randomUUID()}`.slice(0, 36),
      amount: pago.monto,
      // El nombre y la descripción del producto viajan en la notificación y nos
      // permiten reconstruir la venta en el webhook (descripción => pago_modalidad).
      productName: producto,
      productDescription: modalidad,
      buyer: {
        user_id: String(comprador.id),
        name: nombre,
        user_email: comprador.email,
        doc_type: "DNI",
        doc_number: datos.dni,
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
