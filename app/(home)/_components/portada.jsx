import Image from "next/image";
import { PROGRAMA_HREF } from "./datos";
import { BotonWhatsApp } from "./pedido";
import { Flota, Inclina, Revelar } from "./movimiento";
import { VideoLoop } from "./videos";
import { BotonHome, Disco, envoltura, esfumaAbajo, fondoNoche } from "./ui";

/**
 * 1 · Portada (noche). Celu: la escena arriba, después el título, los botones y la bajada.
 * Compu: el texto a la izquierda y la escena inclinable a la derecha, con el disco girando detrás.
 */
export default function Portada() {
  return (
    <section id="inicio" className={`relative overflow-clip pb-[146px] pt-4 lg:pb-[140px] lg:pt-20 ${fondoNoche}`}>
      <div className={esfumaAbajo} />
      <div className={`${envoltura} grid items-center gap-7 lg:grid-cols-12 lg:gap-6`}>
        <div className="order-2 flex flex-col lg:order-1 lg:col-span-7">
          <h1 className="text-[length:clamp(33px,10.8vw,42px)] font-light leading-[1.06] tracking-[-0.02em] text-home-blanco [text-wrap:balance] lg:text-[length:clamp(40px,4.6vw,68px)] lg:leading-[1.02]">
            <span className="text-[0.74em]">Convertite en</span>
            <br /> <strong className="inline-block font-bold tracking-[-0.03em]">Personal Trainer</strong>
          </h1>
          <Revelar as="p" demora={0.25} className="mt-2 max-w-[18ch] text-[21px] font-bold leading-[1.2] text-home-celeste lg:mt-3 lg:max-w-[22ch] lg:text-[length:clamp(24px,2.2vw,32px)]">
            Sé el entrenador que todos quieren tener
          </Revelar>
          <p className="order-4 mt-7 max-w-[62ch] text-[16px] font-medium leading-[1.6] text-home-gris lg:order-3 lg:mt-6 lg:text-[17px]">
            Practicá desde la primera clase y salí con las habilidades que necesitás para diseñar tus propios entrenamientos y
            trabajar donde quieras: en los mejores gimnasios o por cuenta propia.
          </p>
          <div id="acciones-portada" className="order-3 mt-6 flex flex-col gap-3 lg:order-4 lg:mt-8 lg:flex-row">
            <BotonHome href={PROGRAMA_HREF} brillo className="w-full lg:w-auto">
              Quiero recibir el programa
            </BotonHome>
            <BotonWhatsApp puerta="asesor" variante="verde-borde" className="w-full lg:w-auto">
              Hablar con un asesor
            </BotonWhatsApp>
          </div>
        </div>

        <div className="relative order-1 isolate w-full lg:order-2 lg:col-span-5 lg:w-[min(100%,500px)] lg:justify-self-end">
          <Disco className="left-1/2 top-1/2 -z-10 w-[168%] -translate-x-1/2 -translate-y-1/2 text-[rgb(31_179_229/0.3)]" />
          <Flota>
            <Inclina className="rounded-[18px] lg:rounded-[20px]">
              <div className="relative aspect-[5/4] overflow-hidden rounded-[inherit] shadow-[0_2px_4px_rgb(2_10_18/0.45),0_32px_64px_-24px_rgb(2_10_18/0.85)] after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_rgb(245_248_251/0.16),inset_0_-1px_0_rgb(31_179_229/0.35)] after:content-[''] lg:aspect-[4/5]">
                <Image
                  src="/home-nuevo/02-1080.webp"
                  alt="Profe de IdaClass corrigiendo a un alumno de Personal Trainer en el piso del gimnasio"
                  fill
                  priority
                  sizes="(min-width: 1024px) 500px, 100vw"
                  className="object-cover object-[50%_30%]"
                />
                <VideoLoop src="/home-nuevo/portada-loop-720.mp4" />
              </div>
              <a
                href="#julio"
                className="absolute left-3 top-3 z-[2] inline-flex items-center gap-2 rounded-full border border-[rgb(245_248_251/0.18)] bg-[rgb(7_24_38/0.9)] py-1.5 pl-1.5 pr-3.5 text-[11px] font-medium leading-[1.3] text-home-gris shadow-[0_10px_24px_-10px_rgb(2_10_18/0.9)] motion-safe:animate-home-flota-ficha lg:-left-12 lg:top-8"
              >
                <Image src="/home-nuevo/julio-cara-112.webp" alt="" width={28} height={28} className="size-7 rounded-full" />
                <span>
                  <b className="block text-[12px] font-bold text-home-blanco">Julio Anghilante</b>
                  25 años de trayectoria
                </span>
              </a>
              <p className="absolute bottom-3 right-3 z-[2] rounded-full border border-[rgb(245_248_251/0.18)] bg-[rgb(7_24_38/0.9)] px-3.5 py-2 text-[12px] font-bold leading-[1.3] text-home-blanco shadow-[0_10px_24px_-10px_rgb(2_10_18/0.9)] lg:-right-6 lg:bottom-8">
                Profe de IdaClass, corrigiendo en el piso
              </p>
            </Inclina>
          </Flota>
        </div>
      </div>
    </section>
  );
}
