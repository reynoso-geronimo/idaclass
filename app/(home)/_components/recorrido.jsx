"use client";

import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { MODULOS, INSCRIPCION_HREF } from "./datos";
import { Revelar } from "./movimiento";
import { BotonHome, Disco, Golpe, Trama, bajada, bloque, envoltura, h2 } from "./ui";

/**
 * 6 · Recorrido de 6 meses: la línea se llena con el scroll y enciende cada módulo cuando pasa por su punto.
 * Cada tramo va de un punto al siguiente, así la línea calza aunque un título ocupe dos renglones.
 * Con "reducir movimiento" queda llena desde el principio.
 */
export default function Recorrido() {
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
      // 0 cuando la lista asoma por el 75 % de la pantalla, 1 cuando su final llega al 45 %.
      const desde = window.innerHeight * 0.75;
      const hasta = window.innerHeight * 0.45;
      const p = (desde - r.top) / (r.height + desde - hasta);
      setAvance(Math.max(0, Math.min(1, p)));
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
    <section id="recorrido" className={`relative overflow-x-clip ${bloque} lg:pt-9`}>
      <Disco className="-left-[200px] top-10 w-[440px] text-[rgb(14_74_99/0.14)]" />
      <Trama className="-right-20 bottom-0" />
      <div className={`${envoltura} lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-6`}>
        <div className="lg:col-span-5">
          <Golpe />
          <Revelar as="h2" demora={0.08} className={h2}>
            <strong>Personal Trainer</strong> <span className="block">+ Instructor de Musculación</span>
          </Revelar>
          <Revelar as="p" demora={0.16} className={bajada}>
            Un programa de formación de seis meses para desarrollar las competencias técnicas y humanas que necesitás para
            desempeñarte como Personal Trainer.
          </Revelar>
        </div>

        <div className="lg:col-span-7">
          <Revelar
            demora={0.24}
            className="mt-7 rounded-[20px] border border-[rgb(245_248_251/0.14)] bg-[linear-gradient(165deg,#0E4A63_0%,#0B2D42_55%,#0B2233_100%)] p-5 text-home-gris shadow-[0_40px_80px_-40px_rgb(2_10_18/0.9)] lg:mt-0 lg:rounded-3xl lg:p-8"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[rgb(245_248_251/0.12)] pb-4">
              <p className="text-[16px] font-medium text-home-blanco lg:text-[17px]">Tu recorrido de formación</p>
              <Badge variant="outline" className="shrink-0 whitespace-nowrap rounded-full border-home-celeste px-3 py-1 text-[13px] font-bold text-home-celeste-claro">
                6 meses
              </Badge>
            </div>

            <ol ref={lista} className="relative mt-5 grid gap-5">
              {MODULOS.map(({ tipo, titulo }, i) => {
                // Cuánto del tramo que sale de este punto ya se llenó: < 0 = la línea todavía no llegó.
                const tramo = avance * (MODULOS.length - 1) - i;
                const encendido = tramo >= -0.001;
                return (
                  <li key={titulo} className="relative grid grid-cols-[20px_minmax(0,1fr)] gap-x-4">
                    {i < MODULOS.length - 1 && (
                      <span aria-hidden="true" className="absolute -bottom-10 left-[9px] top-5 w-0.5 bg-[rgb(245_248_251/0.14)]">
                        <span
                          style={{ transform: `scaleY(${Math.max(0, Math.min(1, tramo))})` }}
                          className="absolute inset-0 origin-top bg-home-celeste shadow-[0_0_10px_rgb(31_179_229/0.6)]"
                        />
                      </span>
                    )}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "relative mt-2.5 size-5 rounded-full border-2 transition-[background-color,border-color,box-shadow] duration-300",
                        encendido
                          ? "border-home-celeste bg-home-celeste shadow-[0_0_0_4px_rgb(31_179_229/0.2)]"
                          : "border-[rgb(245_248_251/0.3)] bg-[#0C2C41]"
                      )}
                    />
                    <div>
                      <p className="text-[13px] font-medium leading-[1.3] text-home-celeste-claro">{tipo}</p>
                      <h3 className="text-[17px] font-medium leading-[1.3] text-home-blanco lg:text-[19px]">{titulo}</h3>
                    </div>
                  </li>
                );
              })}
            </ol>
            <p className="mt-6 max-w-[62ch] border-t border-[rgb(245_248_251/0.12)] pt-5 text-[13px] font-medium leading-[1.55]">
              Contenidos y secuencia sujetos al plan académico vigente. Solicitanos el programa actualizado y las condiciones de
              cursada.
            </p>
          </Revelar>
          <div className="mt-[22px] flex lg:mt-[26px]">
            <BotonHome href={INSCRIPCION_HREF} className="max-lg:w-full">
              Inscribirme ahora
            </BotonHome>
          </div>
        </div>
      </div>
    </section>
  );
}
