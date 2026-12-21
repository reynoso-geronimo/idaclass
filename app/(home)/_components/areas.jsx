import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { AREAS } from "./datos";
import { Revelar } from "./movimiento";
import { Disco, Golpe, IconoArea, Trama, bajada, bloque, envoltura, h2, tarjetaClara, tarjetaHover } from "./ui";

/** 3b · Formación integral: las 4 áreas en tarjetas blancas sobre la luz. */
export default function Areas() {
  return (
    <section id="areas" className={`relative overflow-x-clip ${bloque} lg:pt-6`}>
      <Disco className="-right-[230px] bottom-[50px] w-[440px] text-[rgb(14_74_99/0.14)]" />
      <Trama className="left-[26%] top-0" />
      <div className={envoltura}>
        <div className="lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-6">
          <div className="lg:col-span-7">
            <Golpe className="mb-[22px]" />
            <Revelar as="p" demora={0.08} className="mb-2 text-[16px] font-medium text-home-pregunta">
              Qué nos diferencia de otros cursos?
            </Revelar>
            <Revelar as="h2" demora={0.12} className={h2}>
              Formación integral para<br className="max-lg:hidden" /> <strong>el fitness actual.</strong>
            </Revelar>
          </div>
          <Revelar as="p" demora={0.16} className={cn(bajada, "lg:col-span-5 lg:col-start-8 lg:m-0 lg:pb-1.5")}>
            Somos la única formación que domina las 4 áreas clave que hoy exigen los gimnasios y clientes para contratar a un
            Personal Trainer.
          </Revelar>
        </div>

        <ol className="mt-[22px] grid gap-3 lg:mt-10 lg:grid-cols-4 lg:gap-6">
          {AREAS.map((a, i) => (
            <Revelar as="li" key={a.titulo} demora={0.22 + i * 0.07}>
              <Card
                className={cn(
                  tarjetaClara,
                  tarjetaHover,
                  "grid h-full grid-cols-[48px_minmax(0,1fr)] gap-x-3.5 gap-y-[3px] p-4 pl-3.5 text-home-fondo lg:grid-cols-1 lg:content-start lg:gap-y-2.5 lg:px-6 lg:pb-7 lg:pt-[26px]"
                )}
              >
                <span className="row-span-2 grid size-12 place-content-center self-start rounded-full bg-[linear-gradient(160deg,rgb(31_179_229/0.16),rgb(31_179_229/0.06))] text-home-celeste-hondo shadow-[inset_0_0_0_1px_rgb(10_118_163/0.22)] lg:row-span-1 lg:mb-2.5 lg:size-[58px]">
                  <IconoArea nombre={a.icono} className="size-6 lg:size-7" />
                </span>
                <h3 className="self-end text-[17px] font-bold leading-[1.3] tracking-[-0.01em] lg:self-start lg:text-[18px]">{a.titulo}</h3>
                <p className="text-[14.5px] font-medium leading-[1.5] text-home-tinta lg:text-[15px]">{a.texto}</p>
              </Card>
            </Revelar>
          ))}
        </ol>
      </div>
    </section>
  );
}
