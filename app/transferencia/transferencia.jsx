"use client";

import { useSyncExternalStore } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { BotonHome, IconoWhatsApp } from "@/app/(home)/_components/ui";
import { WHATSAPP } from "@/app/personal-trainer/_components/datos";
import { PREVENTA } from "@/lib/preventa";
import { leerTransferencia } from "../checkout/comprador";
import Marco, { enlace, tarjeta } from "../checkout/marco";

const pesos = monto => `$\u00a0${monto.toLocaleString("es-AR")}`; // el espacio no deja cortar el renglón ahí
const sinCambios = () => () => {};

const { titular, banco, cbu, alias, cuit, numero } = PREVENTA.cuenta;
const CUENTA = [
  ["Titular", titular],
  ["Banco", banco],
  ["CBU", cbu, true],
  ["Alias", alias, true],
  ["CUIT", cuit],
  ["N° de cuenta", numero],
];

const copiar = async (rotulo, valor) => {
  try {
    await navigator.clipboard.writeText(valor);
    toast.success(`${rotulo} copiado`, { position: "top-center" });
  } catch {
    toast.error("No se pudo copiar. Mantené apretado el número para copiarlo.", { position: "top-center" });
  }
};

/**
 * A dónde lleva el checkout a quien eligió transferencia: los datos del banco y el WhatsApp para mandar el comprobante.
 * `inscripcion` es el ID en CAMPAÑA, en el backoffice. Cuánto transferir por ella lo dejó el checkout en esta pestaña.
 * Quien entra sin eso, por ejemplo desde un link guardado, ve los datos del banco sin el monto.
 */
export default function Transferencia({ inscripcion }) {
  const pedido = JSON.parse(useSyncExternalStore(sinCambios, () => leerTransferencia(inscripcion), () => null));
  const cuotasDespues = (pedido?.cuotas ?? 1) - 1;

  // Sin el nombre: el link lo pueden registrar las herramientas de medición, y con el número alcanza para encontrarlo.
  const mensaje = pedido
    ? [
        `Hola, me inscribí al curso de ${pedido.curso} (Presencial) y te mando el comprobante de la transferencia.`,
        `Inscripción N° ${pedido.inscripcion}`,
        pedido.sede && `Sede: ${pedido.sede}`,
        `Monto: ${pesos(pedido.monto)}`,
      ]
    : ["Hola, te mando el comprobante de la transferencia por mi inscripción."];

  return (
    <Marco titulo={pedido ? "Falta tu transferencia" : "Datos para transferir"} className="max-w-[620px]">
      {pedido ? (
        <div className="mt-2 text-[16px] leading-[1.5]">
          <p>
            Transferí <b className="whitespace-nowrap text-[22px] text-home-fondo">{pesos(pedido.monto)}</b> y mandanos el
            comprobante por WhatsApp.
          </p>
          <p className="mt-1">
            {cuotasDespues
              ? `Es la cuota 1. Después, ${cuotasDespues} cuotas de ${pesos(pedido.valor)}, ${pedido.meses}.`
              : "Es el curso completo: después no pagás nada más."}
          </p>
        </div>
      ) : (
        <p className="mt-2 text-[16px] leading-[1.5]">
          Si ya te inscribiste y no recordás el monto, escribinos por WhatsApp. Si todavía no, empezá por{" "}
          <a href="/personal-trainer" className={enlace}>
            la página del curso
          </a>
          .
        </p>
      )}

      <section aria-label="Datos de la cuenta" className={`${tarjeta} mt-5`}>
        <dl className="divide-y divide-[rgb(11_34_51/0.1)] text-[15px]">
          {CUENTA.map(([rotulo, valor, seCopia]) => (
            <div key={rotulo} className="flex min-h-[52px] flex-wrap items-center justify-between gap-x-3 py-1.5">
              <dt>{rotulo}</dt>
              <dd className="flex items-center gap-1 font-bold tabular-nums text-home-fondo">
                {valor}
                {seCopia && (
                  <button
                    type="button"
                    onClick={() => copiar(rotulo, valor)}
                    aria-label={`Copiar ${rotulo}`}
                    className="-mr-2.5 grid size-11 shrink-0 place-items-center rounded-xl text-home-celeste-hondo hover:bg-home-luz focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-home-celeste-hondo"
                  >
                    <Copy aria-hidden="true" className="size-5" />
                  </button>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {pedido && (
        <p className="mt-4 text-[15px] leading-[1.5]">
          Tu inscripción es la <b className="text-home-fondo">N° {pedido.inscripcion}</b>: {pedido.curso}, presencial
          {pedido.sede && <>, en {pedido.sede}</>}.
        </p>
      )}

      <BotonHome
        variante="verde"
        href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje.filter(Boolean).join("\n"))}`}
        target="_blank"
        rel="noopener"
        className="mt-5 w-full"
      >
        <IconoWhatsApp />
        Mandar el comprobante
      </BotonHome>
      <p className="mt-3 text-center text-[14px] leading-[1.5]">
        Cuando se acredite, administración te escribe por WhatsApp para darte acceso al campus.
      </p>
    </Marco>
  );
}
