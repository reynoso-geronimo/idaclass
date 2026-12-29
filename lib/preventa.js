/**
 * La preventa 2027 de Personal Trainer presencial, con las condiciones que confirmó IdaClass el 23/12/2026.
 * Lo que cambia se toca solo acá: lo leen la landing (app/personal-trainer), el checkout y la acción que cobra, así que los
 * montos siempre coinciden. El precio de base sale de la base (lib/compra.js) y, en la landing, de COMPRA.
 */
export const PREVENTA = {
  curso: "Personal Trainer",
  // Descuento sobre la primera cuota, en %; vale también en un pago. Se aplica la primera etapa que no venció y, si no
  // queda ninguna, no hay descuento. `hasta`: el último día, inclusive, en hora de Argentina.
  // Falta definir cuál sigue después del 21/01.
  etapas: [{ porciento: 50, hasta: "2027-01-21" }],
  // Recargo con tarjeta, en %. El acordado es 12: queda en 0 hasta que se confirme. Con 0 no se nombra en
  // ninguna pantalla y los dos medios cuestan lo mismo.
  recargoTarjeta: 0,
  // La web cobra la primera cuota o el curso completo. Las demás las coordina administración, en estos meses.
  meses: "de abril a septiembre",
  cuenta: {
    titular: "IDACLASS",
    banco: "Galicia",
    cbu: "0070025220000009976126",
    alias: "IDACLASS",
    cuit: "30-71938786-8",
    numero: "0009976-1 025-2",
  },
};

export const MEDIOS = ["transferencia", "tarjeta"];

/** La fecha de hoy en Argentina: "2027-01-21". */
export const hoyArgentina = () => new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10);

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
/** "2027-01-21" → "21 de enero". Sin Date, para que la zona horaria no corra el día. */
export const fechaLarga = fecha => `${Number(fecha.slice(8))} de ${MESES[Number(fecha.slice(5, 7)) - 1]}`;

/**
 * Las formas de pagar un curso: todo junto o en cuotas.
 *  - valor: el monto que la nombra ("7 cuotas de $ 120.000"); monto: lo que se paga hoy; total: lo que sale el curso.
 */
export function formasDePago({ unPago, cuota, cuotas }) {
  const pagos = [{ modalidad: "Pago total", titulo: "1 pago de", valor: unPago, monto: unPago, total: unPago }];
  if (cuotas > 0 && cuota > 0) {
    pagos.push({ modalidad: "Pago en cuotas", titulo: `${cuotas} cuotas de`, valor: cuota, monto: cuota, total: cuota * cuotas, cuotas });
  }
  return pagos;
}

/** Las mismas formas de pago con las condiciones de la preventa: cada una por transferencia y con tarjeta. */
export function conPreventa(pagos, hoy) {
  const etapa = PREVENTA.etapas.find(({ hasta }) => hoy <= hasta);
  const cuota = pagos.find(pago => pago.cuotas)?.valor ?? 0;

  return MEDIOS.flatMap(medio => {
    const recargo = medio === "tarjeta" ? PREVENTA.recargoTarjeta : 0;
    const conRecargo = monto => Math.round((monto * (100 + recargo)) / 100);
    const descuento = etapa ? Math.round((conRecargo(cuota) * etapa.porciento) / 100) : 0;

    return pagos
      .map(pago => {
        const lista = pago.cuotas ? conRecargo(pago.valor) * pago.cuotas : conRecargo(pago.valor);
        const total = lista - descuento;
        return {
          ...pago,
          medio,
          valor: pago.cuotas ? conRecargo(pago.valor) : total,
          monto: pago.cuotas ? conRecargo(pago.valor) - descuento : total,
          total,
          ...(pago.cuotas && { meses: PREVENTA.meses }),
          ...(descuento && { descuento: { ...etapa, monto: descuento } }),
          ...(recargo && { recargo }),
        };
      })
      .reverse(); // primero las cuotas, que son las que tienen el descuento a la vista
  });
}
