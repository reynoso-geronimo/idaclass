import { DataTypes } from "sequelize";
import sequelize from "../lib/sequelize.js";

/**
 * Inscripción a un curso hecha sin cuenta (preventa 2027 de Personal Trainer). Se crea al enviar el checkout
 * y guarda lo que se eligió y lo que hay que pagar; el pago llega después (Nave o comprobante de transferencia).
 * `token` es el identificador público: va en la URL de seguimiento, donde se sube el comprobante.
 * `envio_id` identifica el envío del formulario (lo genera el navegador y es único): si la respuesta se pierde y
 * la persona vuelve a enviar, se encuentra la misma inscripción en vez de crear otra.
 * Estados:
 *  - transferencia: pendiente_pago -> comprobante_recibido -> pagada | rechazada (rechazada admite otro comprobante)
 *  - tarjeta: pago_no_iniciado mientras no hay link de pago de Nave (o si Nave no pudo crearlo; el checkout la
 *    reutiliza al reintentar) -> pendiente_pago con el link (`checkout_url`) -> pagada cuando Nave avisa el pago;
 *    pago_a_revisar si Nave aprobó un pago que no coincide con lo esperado.
 * `a_revisar_desde`: cuándo entró a la cola de revisión del backoffice (comprobante recibido o pago a revisar).
 * La tabla se crea y se actualiza con scripts/migrate-inscripciones.mjs.
 */
export const ESTADOS = {
  pendiente_pago: "Pendiente de pago",
  pago_no_iniciado: "Pago no iniciado",
  pago_a_revisar: "Pago a revisar",
  comprobante_recibido: "Comprobante recibido",
  pagada: "Pagada",
  rechazada: "Comprobante rechazado",
};

const Inscripcion = sequelize.define(
  "inscripciones",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    token: { type: DataTypes.STRING(36), allowNull: false, unique: true },
    envio_id: { type: DataTypes.STRING(36), unique: true },
    curso: { type: DataTypes.STRING(120), allowNull: false },
    sede_id: { type: DataTypes.STRING(80), allowNull: false },
    sede_nombre: { type: DataTypes.STRING(160), allowNull: false },
    nombre: { type: DataTypes.STRING(100), allowNull: false },
    apellido: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(190), allowNull: false },
    telefono: { type: DataTypes.STRING(30), allowNull: false },
    dni: { type: DataTypes.STRING(20), allowNull: false },
    medio: { type: DataTypes.STRING(20), allowNull: false }, // transferencia | tarjeta
    plan: { type: DataTypes.STRING(20), allowNull: false }, // cuotas | unico
    cuota: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    beneficio: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    monto_total: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    monto_hoy: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    estado: { type: DataTypes.STRING(30), allowNull: false, defaultValue: "pendiente_pago" },
    external_payment_id: { type: DataTypes.STRING(36) },
    payment_id_nave: { type: DataTypes.STRING(255) },
    checkout_url: { type: DataTypes.STRING(600) },
    a_revisar_desde: { type: DataTypes.DATE },
    comprobante_archivo: { type: DataTypes.STRING(255) },
    comprobante_tipo: { type: DataTypes.STRING(60) },
    comprobante_subido_at: { type: DataTypes.DATE },
    revisado_por: { type: DataTypes.STRING(190) },
    revisado_at: { type: DataTypes.DATE },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  },
  { freezeTableName: true, tableName: "inscripciones", timestamps: false }
);

export default Inscripcion;
