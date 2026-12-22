/**
 * Precios de la preventa 2027 de Personal Trainer. Es la única fuente de los montos: la usan el bloque de compra
 * de la landing, el checkout (/personal-trainer/inscripcion) y el servidor al cobrar. El navegador nunca manda
 * un monto: manda medio y plan, y el servidor vuelve a hacer esta cuenta.
 *
 * Para cambiar precio, recargo o la fecha del beneficio, se cambia solo PRECIOS.
 */
export const PRECIOS = {
  lista: 1120000, // precio de lista (va tachado)
  descuento: 25, // % de preventa sobre el precio de lista
  cuotas: 7,
  recargoTarjeta: 0.12, // con tarjeta: 12 % sobre cada cuota
  beneficio: {
    primeraCuota: 0.5, // la primera cuota queda a la mitad
    hasta: "21/01", // como se muestra
    // Último instante en que vale: fin del 21/01/2027, hora de Argentina. Después se apaga solo.
    fin: Date.parse("2027-01-22T00:00:00-03:00"),
  },
};

export const MEDIOS = { transferencia: "Transferencia", tarjeta: "Tarjeta" };
export const PLANES = { cuotas: `${PRECIOS.cuotas} cuotas`, unico: "Un pago" };

// "$120.000". A mano (sin toLocaleString) para que el servidor y el navegador escriban siempre lo mismo.
export const pesos = (n) => "$" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const beneficioVigente = (ahora = Date.now()) => ahora < PRECIOS.beneficio.fin;

/**
 * La cuenta del checkout para un medio ("transferencia" | "tarjeta") y un plan ("cuotas" | "unico").
 *  - cuota: valor de cada cuota (con recargo si es tarjeta)
 *  - completo: las 7 cuotas sin el beneficio
 *  - beneficio: lo que se descuenta de la primera cuota (0 si ya venció)
 *  - total: lo que cuesta el curso
 *  - hoy: lo que se paga ahora (la primera cuota, o todo si es un pago)
 *  - restantes: cuántas cuotas quedan después de hoy
 */
export function calcular({ medio = "transferencia", plan = "cuotas", ahora = Date.now() } = {}) {
  const base = PRECIOS.lista * (1 - PRECIOS.descuento / 100);
  const cuota = Math.round((base / PRECIOS.cuotas) * (medio === "tarjeta" ? 1 + PRECIOS.recargoTarjeta : 1));
  const completo = cuota * PRECIOS.cuotas;
  const beneficio = beneficioVigente(ahora) ? Math.round(cuota * PRECIOS.beneficio.primeraCuota) : 0;
  const total = completo - beneficio;
  const primera = cuota - beneficio;
  const enCuotas = plan === "cuotas";
  return { cuota, completo, beneficio, total, primera, hoy: enCuotas ? primera : total, restantes: enCuotas ? PRECIOS.cuotas - 1 : 0 };
}
