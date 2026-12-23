import { Montserrat } from "next/font/google";
import { notFound } from "next/navigation";
import Inscripcion from "@/models/Inscripcion";
import { ADMITE_COMPROBANTE, datosTransferencia } from "@/lib/comprobantes";
import { registrarError } from "@/lib/registro";
import { MENSAJES, WHATSAPP } from "../../_components/datos";
import { MEDIOS, PLANES, PRECIOS, pesos } from "../../_components/precios";
import Comprobante from "./comprobante";

/**
 * Seguimiento de una inscripción (la URL lleva el token, que solo tiene quien se inscribió).
 *  - transferencia: datos de la cuenta, monto y carga del comprobante. Los datos para transferir se muestran
 *    solo mientras no hay comprobante; una vez recibido, la página no vuelve a pedir la transferencia (para que
 *    nadie pague dos veces) y deja únicamente reemplazar el archivo.
 *  - tarjeta: acá vuelve el alumno desde Nave; el pago lo confirma el webhook (app/(payment)/navepayment).
 * No muestra DNI, email ni teléfono: quien tenga el link solo ve el nombre, la sede y los montos.
 */
const montserrat = Montserrat({ subsets: ["latin"], weight: ["300", "500", "700"], display: "swap" });

export const metadata = { title: "Tu inscripción | IdaClass Academy", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const caja = "rounded-[20px] border border-[rgb(11_34_51/0.1)] bg-white p-5 text-home-fondo shadow-[0_1px_2px_rgb(11_34_51/0.07),0_24px_48px_-24px_rgb(14_74_99/0.38)] lg:p-7";
const Dato = ({ nombre, children }) =>
  children ? (
    <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 py-2.5 text-[15px] font-medium">
      <dt className="text-home-tinta">{nombre}</dt>
      <dd className="select-all break-all font-bold">{children}</dd>
    </div>
  ) : null;

export default async function Seguimiento({ params }) {
  const { token } = await params;
  if (!/^[0-9a-f-]{36}$/.test(token)) notFound();
  let i;
  try {
    i = (await Inscripcion.findOne({ where: { token } }))?.toJSON();
  } catch (error) {
    // La consulta lleva el token de seguimiento: al log va solo el código del error, no la excepción entera.
    throw new Error(`No se pudo leer la inscripción (ref. ${registrarError("seguimiento.leer", error)})`);
  }
  if (!i) notFound();

  const hoy = pesos(Number(i.monto_hoy));
  const cuenta = datosTransferencia();
  const transferencia = i.medio === "transferencia";
  const puedeSubir = transferencia && ADMITE_COMPROBANTE.includes(i.estado);
  const whatsapp = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`${MENSAJES.asesor}\nInscripción: ${i.nombre} ${i.apellido} · ${i.sede_nombre}`)}`;
  const datosCuenta = cuenta ? (
    <dl className="mt-3 divide-y divide-[rgb(11_34_51/0.1)] rounded-xl bg-home-luz px-4">
      <Dato nombre="Titular">{cuenta.titular}</Dato>
      <Dato nombre="CUIT">{cuenta.cuit}</Dato>
      <Dato nombre="Banco">{cuenta.banco}</Dato>
      <Dato nombre="CBU">{cuenta.cbu}</Dato>
      <Dato nombre="Alias">{cuenta.alias}</Dato>
    </dl>
  ) : (
    <p className="mt-2 text-[15px] font-medium leading-[1.55]">Pedinos los datos de la cuenta por WhatsApp y después subí acá el comprobante.</p>
  );

  const aviso = {
    pagada: ["¡Listo! Tu inscripción está confirmada", "Te vamos a escribir por WhatsApp para darte acceso al campus virtual."],
    comprobante_recibido: ["Recibimos tu comprobante", "Ya está: no tenés que hacer nada más. Lo revisamos y te confirmamos el cupo por WhatsApp."],
    rechazada: ["No pudimos validar tu comprobante", "Subí uno nuevo o escribinos por WhatsApp para resolverlo."],
    pago_a_revisar: ["Estamos revisando tu pago", "Recibimos un pago, pero necesitamos verificarlo. Te escribimos por WhatsApp para confirmarte el cupo."],
    pago_no_iniciado: ["No se pudo iniciar el pago", "El pago con tarjeta no llegó a empezar y no se te cobró nada. Volvé a la página del curso para inscribirte de nuevo o escribinos por WhatsApp."],
    pendiente_pago: transferencia
      ? ["Falta un paso: transferí y subí el comprobante", "Tu cupo queda reservado cuando recibimos el comprobante."]
      : ["Estamos confirmando tu pago", "Si ya pagaste en Nave, la confirmación puede tardar unos minutos: volvé a cargar esta página. Si no llegaste a pagar, escribinos y lo resolvemos."],
  }[i.estado] || ["Tu inscripción", ""];

  return (
    <main className={`${montserrat.className} min-h-[70vh] bg-home-luz px-4 py-10 text-home-tinta antialiased [font-synthesis:none] lg:py-16`}>
      <div className="mx-auto grid max-w-[640px] gap-6">
        <div className={caja}>
          <p className={`inline-flex rounded-full px-3 py-1.5 text-[12px] font-bold uppercase tracking-[0.06em] ${i.estado === "pagada" ? "bg-[#EBFBEE] text-[#1E6B30]" : i.estado === "rechazada" ? "bg-[#FFE8D6] text-[#C2410C]" : "bg-home-fondo text-home-blanco"}`}>
            Personal Trainer · preventa 2027
          </p>
          <h1 className="mt-4 text-[24px] font-bold leading-[1.2] lg:text-[28px]">{aviso[0]}</h1>
          {aviso[1] && <p className="mt-2 text-[16px] font-medium leading-[1.55]">{aviso[1]}</p>}
          <dl className="mt-5 divide-y divide-[rgb(11_34_51/0.1)] border-y border-[rgb(11_34_51/0.1)]">
            <Dato nombre="Alumno">{`${i.nombre} ${i.apellido}`}</Dato>
            <Dato nombre="Sede">{i.sede_nombre}</Dato>
            <Dato nombre="Pago">{`${MEDIOS[i.medio]} · ${PLANES[i.plan]}`}</Dato>
            <Dato nombre="Total del curso">{pesos(Number(i.monto_total))}</Dato>
            <Dato nombre={i.estado === "pagada" ? "Pagaste" : i.estado === "comprobante_recibido" ? "Monto de este pago" : "Hoy pagás"}>{hoy}</Dato>
            {i.plan === "cuotas" && <Dato nombre="Después">{`${PRECIOS.cuotas - 1} cuotas de ${pesos(Number(i.cuota))} (abr a sep)`}</Dato>}
          </dl>
        </div>

        {/* Todavía no hay comprobante: los dos pasos, transferir y subirlo. */}
        {puedeSubir && i.estado === "pendiente_pago" && (
          <div className={caja}>
            <h2 className="text-[19px] font-bold leading-[1.3]">1. Transferí {hoy}</h2>
            {datosCuenta}
            <h2 className="mt-6 text-[19px] font-bold leading-[1.3]">2. Subí el comprobante</h2>
            <Comprobante token={i.token} yaSubido={false} />
          </div>
        )}

        {/* Ya hay un comprobante (recibido o rechazado): no se pide transferir otra vez, solo se puede cambiar el archivo. */}
        {puedeSubir && i.estado !== "pendiente_pago" && (
          <div className={caja}>
            <h2 className="text-[19px] font-bold leading-[1.3]">{i.estado === "rechazada" ? "Subí un comprobante nuevo" : "¿Subiste el archivo equivocado?"}</h2>
            <p className="mt-2 text-[15px] font-medium leading-[1.55]">
              {i.estado === "rechazada"
                ? `Si ya transferiste ${hoy}, no transfieras de nuevo: subí el comprobante de esa transferencia.`
                : "Podés reemplazarlo. No hace falta que transfieras de nuevo."}
            </p>
            <Comprobante token={i.token} yaSubido={!!i.comprobante_archivo} />
            {i.estado === "rechazada" && (
              <details className="mt-5 border-t border-[rgb(11_34_51/0.1)] pt-4">
                <summary className="cursor-pointer text-[15px] font-bold text-home-celeste-hondo">Todavía no transferí: ver los datos de la cuenta</summary>
                <p className="mt-3 text-[15px] font-medium leading-[1.55]">Transferí {hoy} una sola vez y subí el comprobante.</p>
                {datosCuenta}
              </details>
            )}
          </div>
        )}

        <a href={whatsapp} target="_blank" rel="noopener" className="justify-self-center text-[15px] font-bold text-home-celeste-hondo underline underline-offset-[3px]">
          ¿Dudas? Hablá con un asesor por WhatsApp
        </a>
      </div>
    </main>
  );
}
