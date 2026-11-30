import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { GOOGLE, PROGRAMA_HREF, RESENAS } from "./datos";
import Carril from "./carril";
import { Revelar } from "./movimiento";
import { BotonHome, Disco, Estrellas, Golpe, Trama, bajada, bloque, envoltura, h2, tarjetaClara, tarjetaHover } from "./ui";

const iniciales = (nombre) =>
  nombre
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

/** 8 · Testimonios: reseñas de Google con la nota de la ficha y el link. */
export default function Testimonios() {
  return (
    <section id="testimonios" className={`relative overflow-x-clip ${bloque}`}>
      <Disco className="-left-[200px] top-20 w-[440px] text-[rgb(14_74_99/0.14)]" />
      <Trama className="-right-10 top-1/3" />
      <div className={envoltura}>
        <div className="lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-6">
          <div className="lg:col-span-7">
            <Golpe />
            <Revelar as="h2" demora={0.08} className={h2}>
              Lo que dicen nuestros estudiantes
            </Revelar>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 lg:self-start lg:pt-9">
            <Revelar as="p" demora={0.16} className={bajada}>
              ¡Vos también podés ser un caso de éxito gracias a IdaClass!
            </Revelar>
            <div className="mt-8 hidden lg:flex">
              <BotonHome href={PROGRAMA_HREF}>Quiero recibir el programa</BotonHome>
            </div>
          </div>
        </div>

        <Revelar demora={0.2}>
          <a
            href={GOOGLE.link}
            target="_blank"
            rel="noopener"
            className="mt-[18px] inline-flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-[rgb(11_34_51/0.1)] bg-white py-2.5 pl-4 pr-[18px] text-home-fondo shadow-[0_1px_2px_rgb(11_34_51/0.07),0_16px_36px_-14px_rgb(14_74_99/0.38)] transition hover:-translate-y-0.5 hover:border-[rgb(31_179_229/0.55)] lg:mt-[22px]"
          >
            <span className="text-[24px] font-bold leading-none tabular-nums">{GOOGLE.nota}</span>
            <Estrellas className="h-[17px] w-[86px]" />
            <span className="sr-only">de 5 estrellas</span>
            <span className="text-[14px] font-medium text-home-tinta">{GOOGLE.total} reseñas en Google</span>
            <span className="text-[14px] font-bold text-home-celeste-hondo underline decoration-1 underline-offset-[3px]">Ver todas</span>
          </a>
        </Revelar>

        <div className="mt-6 lg:mt-8">
          <Carril etiqueta="Testimonio" className="lg:grid-cols-3 lg:gap-6">
            {RESENAS.map((r, i) => (
              <li key={r.nombre} className="w-[min(300px,82vw)] lg:w-auto">
                <Revelar demora={0.08 + Math.min(i, 3) * 0.06} className="h-full">
                  <Card className={cn(tarjetaClara, tarjetaHover, "flex h-full flex-col p-5 lg:p-6")}>
                    <Estrellas className="mb-3.5" />
                    <blockquote className="flex-1 text-[15px] font-medium leading-[1.7] text-home-fondo lg:text-[16px]">“{r.texto}”</blockquote>
                    <div className="mt-5 flex items-center gap-3 border-t border-[rgb(11_34_51/0.1)] pt-4">
                      <Avatar className="size-11">
                        <AvatarFallback className="bg-[linear-gradient(160deg,#0E4A63,#0B2233)] text-[14px] font-bold text-home-blanco">
                          {iniciales(r.nombre)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-[15px] font-bold leading-[1.3] text-home-fondo">{r.nombre}</p>
                        <p className="text-[13px] font-medium text-home-tinta">Reseña de Google · {r.cuando}</p>
                      </div>
                    </div>
                  </Card>
                </Revelar>
              </li>
            ))}
          </Carril>
        </div>
      </div>
    </section>
  );
}
