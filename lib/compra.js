import { cookies, headers } from "next/headers";
import { getToken } from "next-auth/jwt";
import bcrypt from "bcrypt";
import { Op } from "sequelize";
import sequelize from "@/lib/sequelize";
import Curso from "@/models/Curso";
import CursosFormacion from "@/models/CursoFormacion";
import User from "@/models/User";
import { PREVENTA, conPreventa, formasDePago, hoyArgentina } from "@/lib/preventa";
import { avisoInscripcion, calcularPreciosCurso } from "@/lib/utils";

/**
 * La compra que pide un link al checkout: /checkout?tipo=…&nombre=…&modalidad=…&sede=…
 * El curso y los precios salen siempre de la base: la página los muestra y la acción los cobra.
 * Devuelve null si el curso no existe o no tiene precio en esa modalidad. Si Operaciones cerró la inscripción desde
 * Strapi, viene su `aviso` y ninguna forma de pago.
 */
export async function armarCompra({ tipo, nombre, modalidad, sede }) {
  const online = modalidad === "ONLINE";
  if (typeof nombre !== "string" || (!online && modalidad !== "PRESENCIAL")) return null;

  const esFormacion = tipo === "CURSO DE FORMACION";
  const curso = await (esFormacion ? CursosFormacion : Curso).findOne({ where: { nombre } });
  const aviso = avisoInscripcion(curso, modalidad);
  if (aviso) return { nombre: curso.nombre, modalidad, aviso, pagos: [] };

  const precio = online ? curso?.precio : curso?.precio_presencial;
  if (!precio) return null;

  // Online usa el descuento del curso; presencial, siempre 25 %.
  const { precioBeca, cuotaPrecio } = calcularPreciosCurso(precio, online ? curso.descuento : 25, curso.cuotas, true);
  if (precioBeca <= 0) return null; // un descuento del 100 % no deja nada para cobrar
  let pagos = formasDePago({ unPago: precioBeca, cuota: cuotaPrecio, cuotas: esFormacion ? curso.cuotas : 0 });
  if (esFormacion && !online && curso.nombre === PREVENTA.curso) pagos = conPreventa(pagos, hoyArgentina());

  // La sede es texto libre del link: las de /personal-trainer no están en la base. Online no lleva: cuesta menos que
  // presencial, y la venta no puede nombrar una sede que no se pagó. [...]: cortar sin partir un emoji, que rompería los links.
  const lugar = !online && typeof sede === "string" ? [...sede.trim()].slice(0, 100).join("") : "";
  return {
    tipo: esFormacion ? "CURSO DE FORMACION" : "CURSO DE ESPECIALIZACION",
    nombre: curso.nombre,
    modalidad: lugar ? `${modalidad} - ${lugar}` : modalidad,
    lugar,
    pagos,
  };
}

/** El usuario que inició sesión, según la cookie. Nunca según lo que mande el navegador. */
export async function usuarioDeLaSesion() {
  const token = await getToken({ req: { cookies: await cookies(), headers: await headers() } });
  return token?.email ? User.findOne({ where: { email: token.email } }) : null;
}

/** El `provider` de las cuentas que creó una compra y tienen el documento como contraseña. */
export const DEL_CHECKOUT = "checkout";

/**
 * La cuenta se crea antes de pagar, y hay quien no termina. Hasta que tiene una venta (un pago confirmado o una
 * transferencia, aunque esté pendiente), o alguien se registra o ingresa con Google con ese email, es un borrador: otra
 * compra sin ingresar le reemplaza todos los datos.
 */
const borrador = id => ({
  id,
  provider: DEL_CHECKOUT,
  [Op.and]: sequelize.literal(`NOT EXISTS (SELECT 1 FROM ventas WHERE user_id = ${Number(id)})`),
});

/**
 * Crea la cuenta de un email o, si la que tiene es un borrador, le guarda `cambios`. Una que ya está en uso no se toca.
 * Todas las cuentas se crean acá: al comprar, al registrarse y al ingresar con Google.
 * Devuelve { usuario, guardada }: `guardada` es false si la cuenta ya estaba en uso.
 *
 * La base no impide dos cuentas con el mismo email: con GET_LOCK, las de un mismo email van de a una. Y que siga siendo
 * un borrador lo comprueba la misma consulta que lo cambia, porque justo antes se puede confirmar su pago.
 */
export const guardarCuenta = (nueva, cambios = nueva) =>
  sequelize.transaction(async transaction => {
    const conEmail = { replacements: [nueva.email], transaction };
    const [[{ turno }]] = await sequelize.query("SELECT GET_LOCK(SHA1(LOWER(?)), 10) AS turno", conEmail);
    if (!turno) throw new Error("otra operación con ese email no termina");
    try {
      let guardada = true;
      let usuario = await User.findOne({ where: { email: nueva.email }, transaction });
      if (!usuario) {
        usuario = await User.create(nueva, { transaction });
      } else {
        const [filas] = await User.update(cambios, { where: borrador(usuario.id), transaction });
        guardada = filas > 0;
        if (guardada) usuario.set(cambios);
      }
      await sequelize.query("COMMIT", { transaction }); // antes de soltar el turno: el que sigue tiene que ver la cuenta
      return { usuario, guardada };
    } finally {
      // Directo en la conexión, que vuelve al pool: si hubo un error, Sequelize puede no aceptar más consultas acá.
      const soltar = listo => transaction.connection.query("DO RELEASE_LOCK(SHA1(LOWER(?)))", [nueva.email], listo);
      await new Promise(soltar);
    }
  });

/**
 * La cuenta de quien compra sin haber ingresado: la que ya tiene ese email o, si no hay, una nueva con sus datos y su
 * documento como contraseña. Un documento lo pueden saber otros: por eso el sitio no muestra los datos de las cuentas.
 * A una cuenta que ya está en uso no se le cambia nada: el email lo puede haber escrito cualquiera.
 */
export async function cuentaDelInvitado(email, datos) {
  const password = await bcrypt.hash(datos.dni, 10);
  return (await guardarCuenta({ ...datos, email, provider: DEL_CHECKOUT, password })).usuario;
}
