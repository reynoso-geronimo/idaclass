import Image from "next/image";
import { CERTIFICADOS, PROGRAMA_HREF } from "./datos";
import { Flota, Inclina, Revelar } from "./movimiento";
import { BotonHome, Disco, Golpe, IconoTilde, bloque, envoltura, h2 } from "./ui";
import { cn } from "@/lib/utils";

/** 7 · Certificados: placa de color con el certificado de muestra (se endereza, flota y se inclina). */
export default function Certificados() {
  return (
    <section id="certificados" className={`relative ${bloque}`}>
      <div className={envoltura}>
        <Revelar className="relative isolate overflow-hidden rounded-[20px] bg-[radial-gradient(60%_70%_at_20%_40%,rgb(31_179_229/0.22),transparent_70%),linear-gradient(160deg,#17638D_0%,#0E4A63_60%,#0B3550_100%)] px-5 py-8 text-home-gris shadow-[0_2px_6px_rgb(11_34_51/0.14),0_36px_70px_-28px_rgb(14_74_99/0.55)] lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-6 lg:rounded-3xl lg:px-16 lg:py-16">
          <Disco className="-bottom-24 -right-24 -z-10 w-[420px] text-[rgb(245_248_251/0.12)]" />
          <div className="lg:col-span-7 lg:col-start-6 lg:row-start-1">
            <Golpe className="bg-[linear-gradient(90deg,#8BD8F2,#1FB3E5)]" />
            <Revelar as="h2" demora={0.08} className={cn(h2, "text-home-blanco")}>
              Convertite en un profesional del fitness con <strong>4 certificados</strong> y aval internacional
            </Revelar>
          </div>

          <figure className="mx-auto mt-8 w-full max-w-[460px] lg:col-span-5 lg:row-span-2 lg:row-start-1 lg:mt-0">
            <Revelar demora={0.08} className="motion-safe:[&:not(.opacity-100)]:rotate-[-6deg]">
              <Flota>
                <Inclina className="rounded-md">
                  <Image
                    src="/home-nuevo/certificado-1007.webp"
                    width={1007}
                    height={814}
                    sizes="(min-width: 1024px) 460px, 90vw"
                    alt="Certificado de muestra de IdaClass, a nombre de Laura Medina, con su código QR"
                    className="h-auto w-full drop-shadow-[0_30px_40px_rgb(2_10_18/0.55)]"
                  />
                </Inclina>
              </Flota>
            </Revelar>
            <figcaption className="mt-3 text-center text-[12px] font-medium text-home-blanco/80">Certificado de muestra</figcaption>
          </figure>

          <div className="lg:col-span-7 lg:col-start-6 lg:row-start-2">
            <ul className="mt-7 grid gap-3">
              {CERTIFICADOS.map((c, i) => (
                <Revelar as="li" key={c} demora={0.24 + i * 0.07} className="grid grid-cols-[22px_minmax(0,1fr)] gap-x-3 text-[15px] font-medium leading-[1.45] text-home-blanco lg:text-[16px]">
                  <span className="mt-px grid size-[22px] place-content-center rounded-full bg-white text-home-fondo">
                    <IconoTilde className="size-3.5" />
                  </span>
                  {c}
                </Revelar>
              ))}
            </ul>
            <div className="mt-8 flex">
              <BotonHome href={PROGRAMA_HREF} className="max-lg:w-full">
                Quiero recibir el programa
              </BotonHome>
            </div>
          </div>
        </Revelar>
      </div>
    </section>
  );
}
