"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import Carril from "@/app/(home)/_components/carril";
import { Revelar } from "@/app/(home)/_components/movimiento";
import { Disco, Golpe, envoltura, esfumaAbajo, esfumaArriba, fondoNoche, h2 } from "@/app/(home)/_components/ui";
import { CASOS } from "./datos";

/** Un video de egresado: sin src hasta el play; se pausa con menos del 30 % a la vista o cuando arranca otro. */
function Caso({ caso, activo, alActivar }) {
  const ref = useRef(null);
  const src = `/personal-trainer/casos/caso-${caso.n}.mp4`;

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => e.intersectionRatio < 0.3 && !v.paused && v.pause(), { threshold: [0, 0.3] });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!activo && v && !v.paused) v.pause();
  }, [activo]);

  const reproducir = () => {
    const v = ref.current;
    if (!v) return;
    alActivar(caso.n);
    if (!v.getAttribute("src")) v.src = src;
    v.play().catch(() => {});
  };

  return (
    <figure>
      <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-[rgb(245_248_251/0.12)] bg-home-hondo shadow-[inset_0_1px_0_rgb(245_248_251/0.08),0_18px_40px_-18px_rgb(2_10_18/0.8)]">
        <video
          ref={ref}
          preload="none"
          playsInline
          controls={activo}
          onPlay={() => alActivar(caso.n)}
          onEnded={() => alActivar(null)}
          aria-label={caso.alt}
          className="block size-full object-cover"
        />
        {!activo && (
          <>
            <Image src={`/personal-trainer/casos/caso-${caso.n}.webp`} alt={caso.alt} fill sizes="(min-width: 1024px) 230px, 240px" className="object-cover" />
            <button
              type="button"
              onClick={reproducir}
              aria-label={`Reproducir el video de ${caso.nombre}, ${caso.dur}`}
              className="absolute left-1/2 top-1/2 z-[2] grid size-16 -translate-x-1/2 -translate-y-1/2 place-content-center rounded-full bg-white text-home-fondo shadow-[0_10px_30px_-8px_rgb(2_10_18/0.8)] transition hover:scale-105"
            >
              <Play className="ml-1 size-6 fill-current" />
            </button>
            <span aria-hidden="true" className="absolute bottom-3 left-3 z-[2] rounded-full border border-[rgb(245_248_251/0.18)] bg-[rgb(7_24_38/0.9)] px-3 py-1.5 text-[12px] font-bold text-home-blanco">
              {caso.dur}
            </span>
          </>
        )}
      </div>
      <figcaption className="mt-3">
        <span className="block text-[16px] font-bold leading-[1.3] text-home-blanco">{caso.nombre}</span>
        <span className="block text-[13px] font-medium leading-[1.4] text-home-gris">{caso.dato}</span>
      </figcaption>
    </figure>
  );
}

/** 5 · +55.000 graduados (noche): los 5 videos de egresados, de a uno. */
export default function Graduados() {
  const [activo, setActivo] = useState(null);
  return (
    <section id="graduados" className={cn("relative overflow-clip pb-[92px] pt-[92px] lg:pb-[150px] lg:pt-[150px]", fondoNoche)}>
      <div className={esfumaArriba} />
      <div className={esfumaAbajo} />
      <Disco className="-right-[170px] top-1/2 w-[440px] text-[rgb(31_179_229/0.3)]" />
      <div className={envoltura}>
        <Golpe />
        <Revelar as="h2" demora={0.08} className={cn(h2, "text-home-blanco")}>
          <strong>+55.000</strong> graduados
        </Revelar>
        <Revelar as="p" demora={0.16} className="mt-3 max-w-[62ch] text-[16px] font-medium leading-[1.6] text-home-gris lg:text-[17px]">
          Unite a la comunidad y sé nuestro próximo caso de éxito.
        </Revelar>
        <div className="mt-8">
          <Carril etiqueta="Video" oscuro className="lg:grid-cols-5 lg:gap-5">
            {CASOS.map((c, i) => (
              <li key={c.n} className="w-[min(240px,64vw)] lg:w-auto">
                <Revelar demora={0.2 + i * 0.07}>
                  <Caso caso={c} activo={activo === c.n} alActivar={setActivo} />
                </Revelar>
              </li>
            ))}
          </Carril>
        </div>
      </div>
    </section>
  );
}
