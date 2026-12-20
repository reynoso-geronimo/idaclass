import { Accordion } from "@/components/ui/accordion";
import { PREGUNTAS, INSCRIPCION_HREF } from "./datos";
import { Desplegable } from "./metodologia";
import { Revelar } from "./movimiento";
import { BotonWhatsApp, EnlaceWhatsApp } from "./pedido";
import { BotonHome, Disco, Golpe, bloque, envoltura, h2 } from "./ui";

const enlace = "font-bold text-home-pregunta underline underline-offset-[3px]";

/** Los botones que nombran las respuestas, como link al mismo lugar. */
const ACCIONES = {
  asesor: <EnlaceWhatsApp puerta="asesor" className={enlace}>“Hablar con un asesor”</EnlaceWhatsApp>,
  inscribirme: <a href={INSCRIPCION_HREF} className={enlace}>“Inscribirme ahora”</a>,
};

/** 11 · Preguntas frecuentes y el cierre con el asesor. */
export default function Preguntas() {
  return (
    <section id="preguntas" className={`relative overflow-x-clip ${bloque} lg:pb-16`}>
      <Disco className="-right-[200px] bottom-0 w-[440px] text-[rgb(14_74_99/0.14)]" />
      <div className={`${envoltura} lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-6`}>
        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <Golpe />
          <Revelar as="h2" demora={0.08} className={h2}>
            Preguntas frecuentes
          </Revelar>
          <div id="otra-pregunta" className="mt-10 hidden lg:block">
            <Revelar as="h3" className="text-[length:clamp(22px,1vw_+_16px,28px)] font-light leading-[1.2] text-home-fondo">
              Tenés otra pregunta?
            </Revelar>
            <div className="mt-5 flex flex-col items-start gap-3">
              <BotonWhatsApp puerta="asesor">Hablar con un asesor</BotonWhatsApp>
              <BotonHome href={INSCRIPCION_HREF}>Inscribirme ahora</BotonHome>
            </div>
          </div>
        </div>

        <Accordion type="single" collapsible className="mt-7 grid gap-2.5 lg:col-span-7 lg:mt-3">
          {PREGUNTAS.map((q, i) => (
            <Revelar key={q.p} demora={0.08 + Math.min(i, 3) * 0.04}>
              <Desplegable value={`p${i}`} titulo={q.p}>
                <p>{q.r}</p>
                {q.pasos && (
                  <ul className="mt-3 grid list-disc gap-2 pl-5">
                    {q.pasos.map((x) => (
                      <li key={x.accion}>
                        <strong className="text-home-fondo">{x.para}</strong> Hacé clic en {ACCIONES[x.accion]} {x.sigue}
                      </li>
                    ))}
                  </ul>
                )}
              </Desplegable>
            </Revelar>
          ))}
        </Accordion>

        <div className="mt-10 lg:hidden">
          <h3 className="text-[24px] font-light leading-[1.2] text-home-fondo">Tenés otra pregunta?</h3>
          <div className="mt-4">
            <BotonWhatsApp puerta="asesor" className="w-full">
              Hablar con un asesor
            </BotonWhatsApp>
          </div>
        </div>
      </div>
    </section>
  );
}
