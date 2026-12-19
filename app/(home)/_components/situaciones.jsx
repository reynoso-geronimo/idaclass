"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { INSCRIPCION_HREF, SITUACIONES } from "./datos";
import Carril from "./carril";
import { Revelar } from "./movimiento";
import { usePedido } from "./pedido";
import { BotonHome, Disco, Golpe, IconoMano, IconoTilde, Trama, bajada, bloque, envoltura, h2, tarjetaClara } from "./ui";

/**
 * 3 · Las tres situaciones. La elegida queda marcada y viaja en el WhatsApp al asesor ("Me identifico con: …").
 * Celu: fila deslizable; compu: tres en fila.
 */
export default function Situaciones() {
  const { situacion, elegir } = usePedido();

  return (
    <section id="situaciones" className={`relative overflow-x-clip ${bloque} lg:pt-12`}>
      <Disco className="-right-[180px] top-14 w-[440px] text-[rgb(14_74_99/0.14)]" />
      <Trama className="-left-[60px] bottom-0" />
      <div className={envoltura}>
        <Golpe />
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
          <Revelar as="h2" className={cn(h2, "lg:col-span-7 lg:row-span-2 lg:row-start-1")}>
            Si te identificás con alguna de estas situaciones, <strong>esto es para vos</strong>
          </Revelar>
          <Revelar as="p" demora={0.16} className={cn(bajada, "lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:mt-0 lg:pt-3")}>
            Sabemos exactamente qué te trae por acá y qué necesitás para dar el gran salto profesional.
          </Revelar>
          <Revelar as="p" demora={0.2} className="mt-5 flex items-center gap-2.5 text-[15px] font-bold leading-[1.4] text-home-fondo lg:col-span-7 lg:row-start-3 lg:mt-6 lg:text-[16px]">
            {/* La mano apunta hacia abajo, a las tarjetas, y se mueve hasta que se elige una. */}
            <span className="grid size-12 shrink-0 place-content-center rounded-full bg-home-celeste text-home-fondo shadow-[0_8px_20px_-8px_rgb(31_179_229/0.9)]">
              <IconoMano className={cn("size-7", !situacion && "motion-safe:animate-home-senala")} />
            </span>
            Seleccioná la opción que corresponda según tu objetivo
          </Revelar>
          <div className="hidden lg:col-span-5 lg:col-start-8 lg:row-start-2 lg:mt-8 lg:flex lg:self-start">
            <BotonHome href={INSCRIPCION_HREF}>Inscribirme ahora</BotonHome>
          </div>
        </div>

        <div className="mt-6 lg:mt-10">
          <Carril etiqueta="Situación" className="lg:grid-cols-3 lg:gap-6">
            {SITUACIONES.map((s, i) => {
              const elegida = situacion === s.id;
              return (
                <li key={s.id} className="w-[min(300px,82vw)] lg:w-auto">
                  <Revelar demora={0.24 + i * 0.07} className="h-full">
                    <div
                      className={cn(
                        tarjetaClara,
                        "group relative flex h-full flex-col p-2 transition-[border-color,box-shadow,translate] duration-200 hover:border-home-celeste lg:hover:-translate-y-1",
                        elegida && "border-home-celeste shadow-[0_0_0_3px_rgb(31_179_229/0.25),0_16px_36px_-14px_rgb(14_74_99/0.38)]"
                      )}
                    >
                      <div className="relative aspect-[4/3] overflow-hidden rounded-[10px]">
                        <Image
                          src={s.foto}
                          alt={s.alt}
                          fill
                          sizes="(min-width: 1024px) 400px, 300px"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                        {/* Se lee como un botón: casilla vacía + "Elegir"; elegida, celeste con el tilde. */}
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5 text-[14px] font-bold leading-none text-home-fondo shadow-[0_8px_20px_-6px_rgb(2_10_18/0.6)] transition-colors duration-200",
                            elegida ? "bg-home-celeste" : "bg-white group-hover:bg-home-celeste"
                          )}
                        >
                          <span
                            className={cn(
                              "grid size-6 place-content-center rounded-full border-2 transition-colors duration-200",
                              elegida ? "border-home-fondo bg-home-fondo text-white" : "border-home-celeste-hondo text-transparent group-hover:border-home-fondo"
                            )}
                          >
                            <IconoTilde className="size-3.5" />
                          </span>
                          {elegida ? "Elegida" : "Elegir"}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
                        <h3 className="text-[19px] font-bold leading-[1.3] tracking-[-0.01em] text-home-fondo lg:text-[20px]">
                          {/* El botón cubre toda la tarjeta: tocar cualquier parte la elige. */}
                          <button
                            type="button"
                            aria-pressed={elegida}
                            aria-describedby={`sit-${s.id}`}
                            onClick={() => elegir(s.id)}
                            className="text-left after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-home-celeste"
                          >
                            {s.titulo}
                          </button>
                        </h3>
                        <p id={`sit-${s.id}`} className="mt-2 text-[14.5px] font-medium leading-[1.55] text-home-tinta lg:text-[15px] [&_strong]:text-home-fondo">
                          {s.desc}
                        </p>
                        <p className={cn("mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-4 text-[13px] font-bold transition-opacity", elegida ? "opacity-100" : "opacity-0")}>
                          <span className="rounded-full bg-home-celeste px-2.5 py-1 text-home-fondo">Esta soy yo</span>
                          <span className="font-medium text-home-tinta">Se suma a tu consulta con el asesor</span>
                        </p>
                      </div>
                    </div>
                  </Revelar>
                </li>
              );
            })}
          </Carril>
        </div>
      </div>
    </section>
  );
}
