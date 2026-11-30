import { Accordion } from "@/components/ui/accordion";
import { PREGUNTAS, PROGRAMA_HREF } from "./datos";
import { Desplegable } from "./metodologia";
import { Revelar } from "./movimiento";
import { BotonWhatsApp, TextoLista } from "./pedido";
import { BotonHome, Disco, Golpe, bloque, envoltura, h2 } from "./ui";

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
              <BotonHome href={PROGRAMA_HREF}>Quiero recibir el programa</BotonHome>
            </div>
          </div>
        </div>

        <Accordion type="single" collapsible className="mt-7 grid gap-2.5 lg:col-span-7 lg:mt-3">
          {PREGUNTAS.map((q, i) => (
            <Revelar key={q.p} demora={0.08 + Math.min(i, 3) * 0.04}>
              <Desplegable value={`p${i}`} titulo={q.p}>
                {q.lista ? (
                  <p>
                    <a href="#lista-2027" className="text-home-fondo underline underline-offset-[3px]">
                      La lista 2027
                    </a>{" "}
                    <TextoLista campo="faq" />
                  </p>
                ) : (
                  <p>{q.r}</p>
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
