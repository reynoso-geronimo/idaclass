import Image from "next/image";
import Link from "next/link";
import { LOGOS_SEDES, SEDES_OFICIALES_HREF } from "./datos";
import { Revelar } from "./movimiento";
import { envoltura } from "./ui";

const filas = [LOGOS_SEDES.filter((_, i) => i % 2 === 0), LOGOS_SEDES.filter((_, i) => i % 2 === 1)];

function Cinta({ logos, vuelve }) {
  return (
    <div className="overflow-hidden [&+&]:mt-1">
      {/* La pista va dos veces para que el corrido no tenga corte; la copia queda oculta para lectores de pantalla. */}
      <ul
        style={{ "--le-marquee-duration": vuelve ? "56s" : "48s" }}
        className={`flex w-max items-center motion-safe:animate-le-marquee group-hover/sedes:[animation-play-state:paused] ${vuelve ? "[animation-direction:reverse]" : ""}`}
      >
        {[false, true].map((copia) =>
          logos.map((s) => (
            <li key={`${s.slug}-${copia}`} aria-hidden={copia || undefined} className="flex h-[54px] shrink-0 items-center justify-center px-[17px] lg:h-14 lg:px-[22px]">
              <Image
                src={s.src}
                alt={copia ? "" : s.nombre}
                width={s.w}
                height={s.h}
                style={{ width: `calc(${s.w}px * var(--k, 1))`, height: `calc(${s.h}px * var(--k, 1))` }}
                className="max-w-none opacity-80"
              />
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

/** 2 · Red de sedes: placa blanca montada sobre el esfumado de la portada, con los 18 logos en dos cintas que corren. */
export default function Sedes() {
  return (
    <section aria-label="Red de sedes" className="relative z-[2] -mt-[104px] lg:-mt-[118px]">
      <div className={envoltura}>
        <Revelar className="grid items-center gap-y-2 rounded-[20px] border border-[rgb(11_34_51/0.06)] bg-white px-5 py-5 text-home-fondo shadow-[0_2px_6px_rgb(11_34_51/0.1),0_30px_60px_-24px_rgb(11_34_51/0.5)] lg:grid-cols-12 lg:gap-x-6 lg:rounded-3xl lg:px-8 lg:py-[22px]">
          <div className="lg:col-span-3">
            <p className="text-[15px] font-medium leading-[1.4] lg:text-[16px]">La red de sedes más grande de Latam</p>
            <p className="text-[26px] font-bold leading-[1.2] tracking-[-0.01em] lg:text-[28px]">+40 sedes</p>
          </div>
          <div className="group/sedes mt-3 overflow-hidden [mask-image:linear-gradient(90deg,transparent_0,#000_9%,#000_91%,transparent_100%)] lg:col-span-7 lg:mt-0 lg:[--k:1.08]">
            {filas.map((logos, i) => (
              <Cinta key={i} logos={logos} vuelve={i === 1} />
            ))}
          </div>
          <p className="justify-self-end lg:col-span-2">
            <Link
              href={SEDES_OFICIALES_HREF}
              className="inline-flex min-h-11 items-center text-right text-[15px] font-medium leading-[1.4] underline decoration-1 underline-offset-4 [text-wrap:balance] hover:text-home-celeste-hondo"
            >
              Tengo un gimnasio y quiero ser sede de IdaClass
            </Link>
          </p>
        </Revelar>
      </div>
    </section>
  );
}
