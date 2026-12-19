"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Revelar } from "@/app/(home)/_components/movimiento";
import { Disco, Golpe, Trama, bajada, bloque, envoltura, h2 } from "@/app/(home)/_components/ui";
import { BotonIrCompra } from "./compra";
import { PROGRAMA } from "./datos";

/**
 * 3 · Programa de estudio: el panel "Tu recorrido de formación" del home, con cada etapa desplegable.
 * La línea se llena con el scroll y enciende cada etapa; con "reducir movimiento" queda llena.
 */
export default function Programa() {
  const lista = useRef(null);
  const [avance, setAvance] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAvance(1);
      return;
    }
    let pendiente = false;
    const medir = () => {
      pendiente = false;
      const el = lista.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const desde = window.innerHeight * 0.75;
      const hasta = window.innerHeight * 0.45;
      setAvance(Math.max(0, Math.min(1, (desde - r.top) / (r.height + desde - hasta))));
    };
    const alScroll = () => {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(medir);
      }
    };
    medir();
    window.addEventListener("scroll", alScroll, { passive: true });
    window.addEventListener("resize", alScroll);
    return () => {
      window.removeEventListener("scroll", alScroll);
      window.removeEventListener("resize", alScroll);
    };
  }, []);

  return (
    <section id="programa" className={`relative overflow-x-clip ${bloque}`}>
      <Disco className="-left-[200px] top-10 w-[440px] text-[rgb(14_74_99/0.14)]" />
      <Trama className="-right-20 bottom-0" />
      <div className={envoltura}>
        <Golpe />
        <Revelar as="h2" demora={0.08} className={h2}>
          Programa de estudio
        </Revelar>
        <Revelar as="p" demora={0.16} className={bajada}>
          Todo lo que necesitás para formarte como personal trainer y ejercer con confianza.
        </Revelar>

        <Revelar
          demora={0.24}
          className="mt-7 rounded-[20px] border border-[rgb(245_248_251/0.14)] bg-[linear-gradient(165deg,#0E4A63_0%,#0B2D42_55%,#0B2233_100%)] p-5 text-home-gris shadow-[0_40px_80px_-40px_rgb(2_10_18/0.9)] lg:mt-9 lg:rounded-3xl lg:p-8"
        >
          <div className="flex items-center justify-between gap-4 border-b border-[rgb(245_248_251/0.12)] pb-4">
            <p className="text-[16px] font-medium text-home-blanco lg:text-[17px]">Tu recorrido de formación</p>
            <Badge variant="outline" className="rounded-full border-home-celeste px-3 py-1 text-[13px] font-bold text-home-celeste-claro">
              6 meses
            </Badge>
          </div>

          <ol ref={lista} className="relative mt-5 grid gap-4">
            <span aria-hidden="true" className="absolute bottom-[22px] left-[21px] top-[22px] w-0.5 rounded-full bg-[rgb(245_248_251/0.14)]" />
            <span
              aria-hidden="true"
              style={{ transform: `scaleY(${avance})` }}
              className="absolute bottom-[22px] left-[21px] top-[22px] w-0.5 origin-top rounded-full bg-home-celeste shadow-[0_0_10px_rgb(31_179_229/0.6)]"
            />
            {PROGRAMA.map((m, i) => {
              const encendido = avance >= i / (PROGRAMA.length - 1) - 0.001;
              return (
                <li key={m.rotulo} className="relative grid grid-cols-[44px_minmax(0,1fr)] items-start gap-x-4">
                  <span
                    className={cn(
                      "relative mt-1 grid size-11 place-content-center rounded-full border-2 text-[15px] font-bold transition-[background-color,border-color,color,box-shadow] duration-300",
                      encendido
                        ? "border-[rgb(31_179_229/0.35)] bg-home-celeste text-home-fondo shadow-[0_0_0_4px_rgb(31_179_229/0.15)]"
                        : "border-[rgb(245_248_251/0.18)] bg-[#0C2C41] text-home-gris"
                    )}
                  >
                    {i + 1}
                  </span>
                  <details className="group rounded-[14px] border border-[rgb(245_248_251/0.12)] bg-[rgb(245_248_251/0.04)] transition-colors open:border-[rgb(31_179_229/0.5)]">
                    <summary className="grid min-h-[52px] cursor-pointer list-none grid-cols-[minmax(0,1fr)_32px] items-center gap-x-3 rounded-[14px] px-4 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-home-celeste [&::-webkit-details-marker]:hidden">
                      <div>
                        <span className="block text-[13px] font-medium leading-[1.3] text-home-celeste-claro">{m.rotulo}</span>
                        <h3 className="text-[17px] font-medium leading-[1.3] text-home-blanco lg:text-[19px]">{m.titulo}</h3>
                      </div>
                      <span className="grid size-8 place-content-center rounded-full border border-[rgb(245_248_251/0.2)] text-home-blanco transition-[transform,background-color,border-color,color] duration-200 group-open:rotate-180 group-open:border-home-celeste group-open:bg-home-celeste group-open:text-home-fondo">
                        <ChevronDown className="size-4" />
                      </span>
                    </summary>
                    <div className="px-4 pb-4 text-[15px] font-medium leading-[1.55] lg:text-[16px]">
                      {m.items && (
                        <ul className="grid gap-1.5">
                          {m.items.map((x) => (
                            <li key={x} className="grid grid-cols-[14px_minmax(0,1fr)] before:mt-[0.6em] before:size-1.5 before:rounded-full before:bg-home-celeste before:content-['']">
                              {x}
                            </li>
                          ))}
                        </ul>
                      )}
                      {m.anexos && (
                        <ul className="grid gap-3">
                          {m.anexos.map((a) => (
                            <li key={a.titulo}>
                              <p className="font-bold text-home-blanco">{a.titulo}</p>
                              {a.texto && <p className="mt-0.5">{a.texto}</p>}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </details>
                </li>
              );
            })}
          </ol>
        </Revelar>
        <div className="mt-8 hidden lg:flex">
          <BotonIrCompra />
        </div>
      </div>
    </section>
  );
}
