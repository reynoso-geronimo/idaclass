import { cookies, headers } from "next/headers";
import { getToken } from "next-auth/jwt";
import bcrypt from "bcrypt";
import { Op } from "sequelize";
import sequelize from "@/lib/sequelize";
import Curso from "@/models/Curso";
import Contacto from "@/models/Contacto";
import CursosFormacion from "@/models/CursoFormacion";
import User from "@/models/User";
import Venta from "@/models/Venta";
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

/** Cómo empieza la `pago_modalidad` de una transferencia que administración todavía no confirmó. */
const PENDIENTE = "Transferencia pendiente";

/**
 * La cuenta se crea antes de pagar, y hay quien no termina. Hasta que tiene una venta, o alguien se registra o ingresa
 * con Google con ese email, es un borrador: otra compra sin ingresar le reemplaza todos los datos.
 * Una transferencia pendiente ya es una venta, salvo para quien demostró que el email es suyo (`verificado`): nadie pagó
 * todavía, y pudo escribirlo otra persona.
 */
const borrador = (id, verificado) => ({
  id,
  provider: DEL_CHECKOUT,
  [Op.and]: sequelize.literal(
    `NOT EXISTS (SELECT 1 FROM ventas WHERE user_id = ${Number(id)}${
      verificado ? ` AND COALESCE(pago_modalidad, '') NOT LIKE '${PENDIENTE}%'` : ""
    })`
  ),
});

/**
 * Corre `tarea` en una transacción, de a una por `clave` aunque lleguen a la vez: la base no impide dos cuentas con el
 * mismo email ni dos ventas de la misma inscripción. Una tarea no puede pedir otro turno: se quedarían sin conexiones.
 */
const deAUna = (clave, tarea) =>
  sequelize.transaction(async transaction => {
    const conClave = { replacements: [clave], transaction };
    const [[{ turno }]] = await sequelize.query("SELECT GET_LOCK(SHA1(LOWER(?)), 10) AS turno", conClave);
    if (!turno) throw new Error("otra operación igual no termina");
    try {
      const resultado = await tarea(transaction);
      await sequelize.query("COMMIT", { transaction }); // antes de soltar el turno: el que sigue tiene que ver lo guardado
      return resultado;
    } finally {
      // Directo en la conexión, que vuelve al pool: si hubo un error, Sequelize puede no aceptar más consultas acá.
      const soltar = listo => transaction.connection.query("DO RELEASE_LOCK(SHA1(LOWER(?)))", [clave], listo);
      await new Promise(soltar);
    }
  });

/**
 * Crea la cuenta de un email o, si la que tiene es un borrador, le guarda `cambios`. Una que ya está en uso no se toca.
 * Todas las cuentas se crean acá: al comprar, al registrarse y al ingresar con Google, que es el único `verificado`.
 * Devuelve { usuario, guardada }: `guardada` es false si la cuenta ya estaba en uso.
 * Que siga siendo un borrador lo comprueba la misma consulta que lo cambia, porque justo antes se puede confirmar su pago.
 */
export const guardarCuenta = (nueva, cambios = nueva, verificado = false) =>
  deAUna(nueva.email, async transaction => {
    const usuario = await User.findOne({ where: { email: nueva.email }, transaction });
    if (!usuario) return { usuario: await User.create(nueva, { transaction }), guardada: true };

    const [filas] = await User.update(cambios, { where: borrador(usuario.id, verificado), transaction });
    if (filas) usuario.set(cambios);
    return { usuario, guardada: filas > 0 };
  });

/**
 * Anota quién compra y qué, como contacto (CAMPAÑA, en el backoffice). Si paga por `transferencia`, anota también la venta,
 * pendiente hasta que administración la confirme con el comprobante. Repetir la misma inscripción no duplica nada.
 * Devuelve el ID del contacto.
 */
export const anotarCompra = (quien, transferencia) =>
  deAUna(`${quien.email} ${quien.curso}`, async transaction => {
    const { id } =
      (await Contacto.findOne({ where: quien, transaction })) ?? (await Contacto.create(quien, { transaction }));
    const external_payment_id = `contacto-${id}`;
    if (transferencia && !(await Venta.findOne({ where: { external_payment_id }, transaction }))) {
      const pago_modalidad = `${PENDIENTE} - ${transferencia.pago_modalidad}`;
      await Venta.create({ ...transferencia, external_payment_id, pago_modalidad }, { transaction });
    }
    return id;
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
