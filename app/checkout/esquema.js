import { z } from "zod";

// Validación de la compra: la usan el formulario (para marcar los campos) y la acción del servidor (para cobrar).
const texto = (mensaje, min = 2) => z.string().trim().min(min, mensaje).max(255, "Es demasiado largo");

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
  nombre: texto("Ingresá tu nombre", 1),
  apellido: texto("Ingresá tu apellido", 1),
  pais: texto("Ingresá tu país"),
  estadoprovincia: texto("Ingresá tu estado o provincia"),
  localidad: texto("Ingresá tu localidad"),
  direccion: texto("Ingresá tu dirección"),
  telefono: numeros(8, 15, "Ingresá tu teléfono con código de área"),
  dni: numeros(5, 15, "Ingresá tu número de documento, sin letras"),
  dob: z
    .string()
    .date("Ingresá tu fecha de nacimiento")
    .refine(
      fecha => fecha >= "1900-01-01" && fecha < new Date().toISOString().slice(0, 10),
      "Revisá tu fecha de nacimiento"
    ),
  pagoModalidad: z.enum(["Pago total", "Pago en cuotas"], { message: "Elegí una forma de pago" }),
});

export const esquemaInvitado = esquemaCompra.extend({
  email: texto("Ingresá tu email").email("Ingresá un email válido"),
});

// Solo del lado del navegador: la contraseña la guarda next-auth, igual que en /signin.
export const esquemaInvitadoConClave = esquemaInvitado
  .extend({
    password: z.string().min(8, "Usá al menos 8 caracteres"),
    confirm: z.string(),
  })
  .refine(datos => datos.password === datos.confirm, { message: "Las contraseñas no coinciden", path: ["confirm"] });
