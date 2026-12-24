import { cookies, headers } from "next/headers";
import { getToken } from "next-auth/jwt";
import bcrypt from "bcrypt";
import Curso from "@/models/Curso";
import CursosFormacion from "@/models/CursoFormacion";
import User from "@/models/User";
import Venta from "@/models/Venta";
import { calcularPreciosCurso } from "@/lib/utils";

/**
 * La compra que pide un link al checkout: /checkout?tipo=…&nombre=…&modalidad=…&sede=…
 * El curso y los precios salen siempre de la base: la página los muestra y la acción los cobra.
 * Devuelve null si el curso no existe o no tiene precio en esa modalidad.
 */
export async function armarCompra({ tipo, nombre, modalidad, sede }) {
  const online = modalidad === "ONLINE";
  if (typeof nombre !== "string" || (!online && modalidad !== "PRESENCIAL")) return null;

  const esFormacion = tipo === "CURSO DE FORMACION";
  const curso = await (esFormacion ? CursosFormacion : Curso).findOne({ where: { nombre } });
  const precio = online ? curso?.precio : curso?.precio_presencial;
  if (!precio) return null;

  // Online usa el descuento del curso; presencial, siempre 25 %.
  const { precioBeca, cuotaPrecio } = calcularPreciosCurso(precio, online ? curso.descuento : 25, curso.cuotas, true);
  if (precioBeca <= 0) return null; // un descuento del 100 % no deja nada para cobrar
  const pagos = [{ modalidad: "Pago total", titulo: "1 pago de", monto: precioBeca }];
  if (esFormacion && curso.cuotas > 0) {
    pagos.push({ modalidad: "Pago en cuotas", titulo: `${curso.cuotas} cuotas de`, monto: cuotaPrecio });
  }

  // La sede es texto libre del link: las de /personal-trainer no están en la base. Online no lleva: cuesta menos que
  // presencial, y la venta no puede nombrar una sede que no se pagó.
  const lugar = !online && typeof sede === "string" ? sede.trim().slice(0, 100) : "";
  return {
    tipo: esFormacion ? "CURSO DE FORMACION" : "CURSO DE ESPECIALIZACION",
    nombre: curso.nombre,
    modalidad: lugar ? `${modalidad} - ${lugar}` : modalidad,
    pagos,
  };
}

/** El usuario que inició sesión, según la cookie. Nunca según lo que mande el navegador. */
export async function usuarioDeLaSesion() {
  const token = await getToken({ req: { cookies: await cookies(), headers: await headers() } });
  return token?.email ? User.findOne({ where: { email: token.email } }) : null;
}

/** El `provider` de las cuentas que crea el checkout, hasta que la persona elige una contraseña o ingresa con Google. */
export const DEL_CHECKOUT = "checkout";

/**
 * La cuenta se crea antes de pagar, y hay quien no termina. Hasta que se paga una compra o su dueño ingresa con Google
 * es un borrador: el próximo que use ese email, al comprar o al registrarse, la completa de nuevo.
 */
export const esBorrador = async usuario =>
  usuario.provider === DEL_CHECKOUT && !(await Venta.count({ where: { user_id: usuario.id } }));

/**
 * La cuenta de quien compra sin haber ingresado: la que ya tiene ese email o, si no hay, una nueva con sus datos y su
 * documento como contraseña. Un documento lo pueden saber otros: por eso el sitio no muestra los datos de las cuentas.
 * A una cuenta que ya está en uso no se le cambia nada: el email lo puede haber escrito cualquiera.
 */
export async function cuentaDelInvitado(email, datos) {
  const cuenta = { ...datos, email, provider: DEL_CHECKOUT, password: await bcrypt.hash(datos.dni, 10) };
  const usuario = await User.findOne({ where: { email } });
  if (!usuario) return User.create(cuenta);
  return (await esBorrador(usuario)) ? usuario.update(cuenta) : usuario;
}
