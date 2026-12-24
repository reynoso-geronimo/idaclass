import sequelize from "../lib/sequelize";
import { DataTypes } from "sequelize";

// Quién quiso comprar qué: una fila por cada pago que se inicia en el checkout, con o sin cuenta.
// `ventas` no guarda los datos del comprador, y quien compra sin cuenta no está en up_users.
// Se pagó si hay una venta con el mismo external_payment_id (la crea app/(payment)/navepayment).
// La tabla se crea con scripts/migrate-pedidos.mjs.
const Pedido = sequelize.define('pedidos', {
    id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true
    },
    external_payment_id: {
        type: DataTypes.STRING(36),
        allowNull: false,
        unique: true
    },
    descripcion: {
        type: DataTypes.STRING
    },
    pago_modalidad: {
        type: DataTypes.STRING
    },
    monto: {
        type: DataTypes.DECIMAL(10, 2)
    },
    nombre: {
        type: DataTypes.STRING
    },
    apellido: {
        type: DataTypes.STRING
    },
    email: {
        type: DataTypes.STRING
    },
    telefono: {
        type: DataTypes.STRING(20)
    },
    dni: {
        type: DataTypes.STRING(20)
    },
    fecha_nacimiento: {
        type: DataTypes.DATEONLY
    },
    pais: {
        type: DataTypes.STRING
    },
    estado_provincia: {
        type: DataTypes.STRING
    },
    localidad: {
        type: DataTypes.STRING
    },
    direccion: {
        type: DataTypes.STRING
    },
    // null si compró sin cuenta.
    user_id: {
        type: DataTypes.INTEGER.UNSIGNED
    }
}, {
    freezeTableName: true,
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false
});

export default Pedido;
