import Image from "next/image";
import { cn } from "@/lib/utils";
import { AREAS_DOCENTES, DOCENTES } from "./datos";
import Carril from "./carril";
import { Revelar } from "./movimiento";
import { Disco, Golpe, bajada, envoltura, esfumaAbajo, esfumaArriba, fondoNoche, h2 } from "./ui";

/**
 * 5 · Equipo (noche): el bloque de docentes de la landing de compra. Los 12 docentes en una fila deslizable
 * (4 a la vista en compu), cada uno con su foto, nombre, formación y área.
 */
export default function Equipo() {
  return (
    <section id="equipo" className={`relative overflow-clip pb-[92px] pt-[92px] lg:pb-[140px] lg:pt-[140px] ${fondoNoche}`}>
      <div className={esfumaArriba} />
      <div className={esfumaAbajo} />
      <Disco className="-right-[170px] top-1/2 w-[440px] text-[rgb(31_179_229/0.3)]" />
      <div className={envoltura}>
        <Golpe />
        <Revelar as="h2" demora={0.08} className={cn(h2, "max-w-[28ch] text-home-blanco")}>
          Conocé al equipo de <strong>docentes</strong> que te guiarán al éxito
        </Revelar>
        <Revelar as="p" demora={0.16} className={cn(bajada, "text-home-gris")}>
          Conocé a los referentes del fitness que no solo enseñan, sino que inspiran. Cada uno de nuestros docentes
          combina experiencia práctica con formación académica para que aprendas de los mejores.
        </Revelar>

        <div className="mt-8 lg:mt-12">
          <Carril etiqueta="Docente" oscuro siempre className="lg:gap-6">
            {DOCENTES.map((d, i) => (
              <li key={d.foto} className="w-[236px] lg:w-[calc((100%_-_72px)/4)]">
                <Revelar demora={0.24 + Math.min(i, 3) * 0.07} className="h-full">
                  <figure>
                    <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[rgb(245_248_251/0.12)] bg-home-hondo shadow-[inset_0_1px_0_rgb(245_248_251/0.08),0_1px_2px_rgb(2_10_18/0.5),0_18px_40px_-18px_rgb(2_10_18/0.8)]">
                      <Image src={d.foto} alt={d.nombre} fill sizes="(min-width: 1024px) 290px, 236px" className="object-cover" />
                    </div>
                    <figcaption className="mt-4">
                      <span className="inline-flex rounded-full border border-[rgb(31_179_229/0.35)] bg-[rgb(31_179_229/0.1)] px-2.5 py-1 text-[11px] font-bold uppercase leading-[1.2] tracking-[0.06em] text-home-celeste-claro">
                        {AREAS_DOCENTES[d.area]}
                      </span>
                      <p className="mt-2.5 text-[18px] font-medium leading-[1.3] text-home-blanco">{d.nombre}</p>
                      {d.formacion && <p className="mt-1 text-[14px] font-medium leading-[1.5] text-home-gris">{d.formacion}</p>}
                    </figcaption>
                  </figure>
                </Revelar>
              </li>
            ))}
          </Carril>
        </div>
      </div>
    </section>
  );
}
