import Image from "next/image";
import { cn } from "@/lib/utils";
import { PROFES, PROGRAMA_HREF } from "./datos";
import Carril from "./carril";
import { Flota, Inclina, Revelar } from "./movimiento";
import { VideoJulio } from "./videos";
import { BotonHome, Disco, Golpe, envoltura, esfumaAbajo, esfumaArriba, fondoNoche, h2 } from "./ui";

const ficha =
  "absolute z-[2] inline-flex items-center gap-1.5 rounded-full border border-[rgb(245_248_251/0.18)] bg-[rgb(7_24_38/0.9)] px-3.5 py-[7px] text-[11px] font-medium leading-[1.3] text-home-gris shadow-[0_10px_24px_-10px_rgb(2_10_18/0.9)]";

/** 5 · Equipo (noche): Julio flota y se inclina (su video carga recién al tocar play) y la fila de profes. */
export default function Equipo() {
  return (
    <section id="equipo" className={`relative overflow-clip pb-[92px] pt-[92px] lg:pb-[140px] lg:pt-[140px] ${fondoNoche}`}>
      <div className={esfumaArriba} />
      <div className={esfumaAbajo} />
      <Disco className="-right-[170px] top-1/2 w-[440px] text-[rgb(31_179_229/0.3)]" />
      <div className={envoltura}>
        <Golpe />
        <Revelar as="h2" demora={0.08} className={cn(h2, "max-w-[28ch] text-home-blanco")}>
          Conocé al equipo de <strong>Trainers Educativos</strong> que te guiará al éxito
        </Revelar>

        <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-16">
          <div className="relative isolate mx-auto w-[min(300px,calc(100%_-_28px))] lg:mx-0 lg:w-[360px]">
            <Disco className="left-1/2 top-1/2 -z-10 w-[168%] -translate-x-1/2 -translate-y-1/2 text-[rgb(31_179_229/0.3)]" />
            <Flota>
              <Inclina className="rounded-[20px]">
                <div id="julio" className="relative aspect-[9/16] overflow-hidden rounded-[inherit] shadow-[0_2px_4px_rgb(2_10_18/0.45),0_32px_64px_-24px_rgb(2_10_18/0.85)] lg:aspect-[9/14]">
                  <VideoJulio src="/home-nuevo/julio-motivacional-720.mp4" poster="/home-nuevo/14-720.webp" duracion="50 segundos">
                    <span className={cn(ficha, "bottom-6 left-3 font-bold text-home-blanco")} aria-hidden="true">
                      0:50
                    </span>
                  </VideoJulio>
                </div>
                <span className={cn(ficha, "right-[-14px] top-[45%] motion-safe:animate-home-flota-ficha lg:right-[-24px]")}>
                  <b className="text-[12px] font-bold text-home-blanco">25 años</b> de trayectoria
                </span>
              </Inclina>
            </Flota>
          </div>

          <div className="flex flex-col">
            <Revelar demora={0.16}>
              <p className="text-[24px] font-medium leading-[1.25] text-home-blanco">Julio Anghilante</p>
              <p className="mt-1.5 text-[16px] font-medium leading-[1.5] text-home-gris">
                fundador de IdaClass
                <br />
                25 años de trayectoria
              </p>
            </Revelar>
            <div className="mt-8">
              <Carril etiqueta="Profe" oscuro className="lg:grid-cols-3 lg:gap-6">
                {PROFES.map((p, i) => (
                  <li key={p.foto} className="w-[256px] lg:w-auto">
                    <Revelar demora={0.24 + i * 0.07}>
                      <figure className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[rgb(245_248_251/0.12)] shadow-[inset_0_1px_0_rgb(245_248_251/0.08),0_1px_2px_rgb(2_10_18/0.5),0_18px_40px_-18px_rgb(2_10_18/0.8)]">
                        <Image src={p.foto} alt={p.alt} fill sizes="(min-width: 1024px) 260px, 256px" className="object-cover" />
                      </figure>
                    </Revelar>
                  </li>
                ))}
              </Carril>
            </div>
            <div className="mt-8 hidden lg:flex">
              <BotonHome href={PROGRAMA_HREF}>Quiero recibir el programa</BotonHome>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
