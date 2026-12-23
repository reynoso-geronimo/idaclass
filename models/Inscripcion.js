import { DataTypes } from "sequelize";
import sequelize from "../lib/sequelize.js";

/**
 * Inscripción a un curso hecha sin cuenta (preventa 2027 de Personal Trainer). Se crea al enviar el checkout
 * y guarda lo que se eligió y lo que hay que pagar; el pago llega después (Nave o comprobante de transferencia).
 * `token` es el identificador público: va en la URL de seguimiento, donde se sube el comprobante.
 * Estados:
 *  - transferencia: pendiente_pago -> comprobante_recibido -> pagada | rechazada (rechazada admite otro comprobante)
 *  - tarjeta: pendiente_pago -> pagada cuando Nave avisa el pago; pago_no_iniciado si Nave no pudo crear el pago
 *    (el checkout la reutiliza al reintentar); pago_a_revisar si Nave aprobó un pago que no coincide con lo esperado.
 * La tabla se crea con scripts/migrate-inscripciones.mjs.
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
