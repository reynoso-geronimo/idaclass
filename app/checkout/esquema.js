import { z } from "zod";
import { MEDIOS } from "@/lib/preventa";

// Validación de la compra: la usan el formulario (para marcar los campos) y la acción del servidor (para cobrar).
const texto = mensaje => z.string().trim().min(1, mensaje).max(255, "Es demasiado largo");

// Teléfonos y documentos se guardan solo con números: "+54 9 11 5555-0000" y "30.111.222" también valen. Se descarta
// todo lo que no sea letra ni número, como los caracteres invisibles que trae un teléfono copiado de la agenda, y los
// ceros de adelante, que la base no guarda.
const numeros = (min, max, mensaje) =>
  z
    .string()
    .transform(valor => valor.replace(/[^\p{L}\d]/gu, "").replace(/^0+/, ""))
    .pipe(z.string().regex(new RegExp(`^\\d{${min},${max}}$`), mensaje));

// Quien ya ingresó no escribe su email: es el de la cuenta.
export const esquemaCompra = z.object({
  nombre: texto("Ingresá tu nombre"),
  apellido: texto("Ingresá tu apellido"),
  telefono: numeros(8, 15, "Ingresá tu WhatsApp con código de área"),
  dni: numeros(5, 15, "Ingresá tu número de documento, sin letras"),
  pagoModalidad: z.enum(["Pago total", "Pago en cuotas"], { message: "Elegí una forma de pago" }),
  // Solo en los cursos que se pueden pagar por transferencia. Ahí el formulario lo exige.
  medio: z.enum(MEDIOS, { message: "Elegí transferencia o tarjeta para seguir" }).optional(),
});

export const esquemaInvitado = esquemaCompra.extend({
  email: texto("Ingresá tu email").email("Ingresá un email válido"),
});
