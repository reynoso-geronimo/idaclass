import Image from "next/image";
import Link from "next/link";
import { FORMACIONES } from "./datos";
import Carril from "./carril";
import { Revelar } from "./movimiento";
import { Disco, Golpe, bloque, envoltura, h2 } from "./ui";

/** 10 · Otras formaciones: como las tarjetas del sitio (la foto se funde en el petróleo), con el nombre y "Ver más". */
export default function Formaciones() {
  return (
    <section id="formaciones" className={`relative overflow-x-clip ${bloque}`}>
      <Disco className="-left-[220px] top-0 w-[440px] text-[rgb(14_74_99/0.14)]" />
      <div className={envoltura}>
        <Golpe />
        <Revelar as="h2" demora={0.08} className={h2}>
          Otras formaciones
        </Revelar>
        <div className="mt-6 lg:mt-8">
          <Carril etiqueta="Formación" className="lg:grid-cols-3 lg:gap-6">
            {FORMACIONES.map((f, i) => (
              <li key={f.nombre} className="w-[272px] lg:w-auto">
                <Revelar demora={0.24 + i * 0.07} className="h-full">
                  <Link
                    href={f.href}
                    className="group relative isolate flex h-full flex-col overflow-hidden rounded-[18px] border border-[rgb(11_34_51/0.1)] bg-[linear-gradient(180deg,#0C2C41_0%,#0B2233_100%)] shadow-[0_2px_4px_rgb(11_34_51/0.14),0_28px_52px_-22px_rgb(11_34_51/0.72)] transition-[translate,box-shadow] duration-300 lg:hover:-translate-y-1 lg:hover:shadow-[0_2px_4px_rgb(11_34_51/0.14),0_36px_60px_-22px_rgb(11_34_51/0.78)]"
                  >
                    <div className="relative -z-10 aspect-[4/3] overflow-hidden after:absolute after:inset-0 after:bg-[linear-gradient(180deg,rgb(11_34_51/0)_38%,rgb(11_34_51/0.6)_70%,#0B2233_100%)] after:content-['']">
                      <Image
                        src={f.foto}
                        alt={f.alt}
                        fill
                        sizes="(min-width: 1024px) 400px, 272px"
                        className="object-cover transition-transform duration-700 lg:group-hover:scale-105"
                      />
                    </div>
                    <div className="-mt-[58px] flex flex-1 flex-col gap-[18px] px-[18px] pb-[18px]">
                      <h3 className="flex-1 text-[22px] font-bold leading-[1.15] tracking-[-0.015em] text-home-blanco [text-shadow:0_2px_14px_rgb(2_10_18/0.55)] lg:text-[24px]">
                        {f.nombre}
                      </h3>
                      <span className="inline-flex min-h-[54px] w-full items-center justify-center rounded-[14px] bg-[linear-gradient(180deg,#45C6EF_0%,#1FB3E5_55%,#15A2D3_100%)] text-[16px] font-bold text-home-fondo shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_2px_4px_rgb(2_10_18/0.4),0_10px_24px_-10px_rgb(31_179_229/0.65)]">
                        Ver más
                      </span>
                    </div>
                  </Link>
                </Revelar>
              </li>
            ))}
          </Carril>
        </div>
      </div>
    </section>
  );
}
