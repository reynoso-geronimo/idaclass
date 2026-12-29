import Image from "next/image";
import { Accordion } from "@/components/ui/accordion";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import Carril from "@/app/(home)/_components/carril";
import { AREAS_DOCENTES, DOCENTES, GOOGLE, RESENAS } from "@/app/(home)/_components/datos";
import { Desplegable } from "@/app/(home)/_components/metodologia";
import { Flota, Inclina, Revelar } from "@/app/(home)/_components/movimiento";
import {
  Disco,
  Estrellas,
  Golpe,
  IconoTilde,
  Trama,
  bajada,
  bloque,
  envoltura,
  esfumaAbajo,
  esfumaArriba,
  fondoNoche,
  h2,
  tarjetaClara,
  tarjetaHover,
} from "@/app/(home)/_components/ui";
import BloqueCompra, { BotonAsesor, BotonIrCompra, Respuesta } from "./compra";
import { APRENDER, CERTIFICADOS, CIFRAS, CURSAR, PREGUNTAS } from "./datos";

/** Las secciones de la landing que no necesitan estado propio. El orden lo arma page.jsx. */

const escena =
  "relative aspect-[4/5] overflow-hidden rounded-[18px] shadow-[0_2px_4px_rgb(2_10_18/0.3),0_32px_64px_-24px_rgb(2_10_18/0.7)] lg:rounded-[20px]";

/** 1 · Portada (noche): el título y, al lado, el bloque de compra. Debajo, la ficha de cifras montada sobre el borde. */
export function Portada() {
  return (
    <>
      <section id="inicio" className={cn("relative overflow-clip pb-[150px] pt-6 lg:pb-[190px] lg:pt-16", fondoNoche)}>
        <div className={esfumaAbajo} />
        <Disco className="-left-[220px] top-10 w-[520px] text-[rgb(31_179_229/0.22)]" />
        <div className={cn(envoltura, "grid items-start gap-7 lg:grid-cols-12 lg:gap-6")}>
          <div className="lg:col-span-6 lg:pt-10">
            <p className="mb-4 inline-flex rounded-full border border-[rgb(245_248_251/0.2)] px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-home-celeste-claro">
              Curso presencial
            </p>
            <h1 className="text-[length:clamp(33px,10.8vw,42px)] font-light leading-[1.06] tracking-[-0.02em] text-home-blanco [text-wrap:balance] lg:text-[length:clamp(40px,4.6vw,68px)] lg:leading-[1.02]">
              <span className="text-[0.74em]">Convertite en</span>
              <br /> <strong className="inline-block font-bold tracking-[-0.03em]">Personal Trainer</strong>
            </h1>
            <Revelar as="p" demora={0.25} className="mt-2 max-w-[20ch] text-[21px] font-bold leading-[1.2] text-home-celeste lg:mt-3 lg:max-w-[24ch] lg:text-[length:clamp(24px,2.2vw,32px)]">
              Tu pasión por el fitness puede ser tu próximo trabajo
            </Revelar>
            <ul className="mt-6 hidden gap-3 lg:grid">
              <Planilla />
            </ul>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <BloqueCompra n={1} />
            <ul className="mt-7 grid gap-3 lg:hidden">
              <Planilla />
            </ul>
          </div>
        </div>
      </section>

      <div className="relative z-[2] -mt-[84px] lg:-mt-[100px]">
        <div className={envoltura}>
          <Revelar as="ul" demora={0.2} className={cn(tarjetaClara, "grid grid-cols-3 divide-x divide-[rgb(11_34_51/0.1)] px-2 py-5 lg:px-6 lg:py-7")}>
            {CIFRAS.map((c) => (
              <li key={c.texto} className="px-2 text-center lg:px-6">
                <span className="block text-[length:clamp(22px,6.4vw,44px)] font-bold leading-[1.05] tracking-[-0.03em] text-home-fondo tabular-nums">{c.num}</span>
                <span className="mt-1 block text-[12px] font-medium leading-[1.3] text-home-tinta lg:text-[15px]">{c.texto}</span>
              </li>
            ))}
          </Revelar>
        </div>
      </div>
    </>
  );
}

function Planilla() {
  const renglones = ["4 certificados y aval internacional", "Cursada presencial: 2 h por semana en tu gimnasio sede", "Práctica real y desarrollo de proyectos propios"];
  return renglones.map((r, i) => (
    <Revelar as="li" key={r} demora={0.32 + i * 0.07} className="grid grid-cols-[22px_minmax(0,1fr)] gap-x-3 text-[16px] font-medium leading-[1.45] text-home-blanco lg:text-[17px]">
      <span className="mt-px grid size-[22px] place-content-center rounded-full bg-home-celeste text-home-fondo">
        <IconoTilde className="size-3.5" />
      </span>
      {r}
    </Revelar>
  ));
}

/** 2 · Al terminar vas a poder. */
export function Aprender() {
  return (
    <section id="aprender" className={cn("relative overflow-x-clip", bloque)}>
      <Trama className="-right-10 top-10" />
      <div className={cn(envoltura, "grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-6")}>
        <div className="lg:col-span-7">
          <Golpe />
          <Revelar as="h2" demora={0.08} className={h2}>
            Al terminar vas a poder
          </Revelar>
          <ul className={cn(tarjetaClara, "mt-7 grid gap-3.5 p-5 lg:p-7")}>
            {APRENDER.map((r, i) => (
              <Revelar as="li" key={r} demora={0.2 + i * 0.05} className="grid grid-cols-[22px_minmax(0,1fr)] gap-x-3 text-[16px] font-medium leading-[1.45] text-home-fondo lg:text-[17px]">
                <span className="mt-px grid size-[22px] place-content-center rounded-full bg-home-celeste text-home-fondo">
                  <IconoTilde className="size-3.5" />
                </span>
                {r}
              </Revelar>
            ))}
          </ul>
          <Revelar as="p" className="mt-7 max-w-[30ch] text-[20px] font-bold leading-[1.3] text-home-fondo lg:text-[22px]">
            Todo esto y más en un curso que te prepara para vivir del fitness
          </Revelar>
          <div className="mt-6 hidden lg:flex">
            <BotonIrCompra />
          </div>
        </div>
        <figure className="mx-auto w-full max-w-[420px] lg:col-span-4 lg:col-start-9">
          <Flota>
            <Inclina className="rounded-[18px] lg:rounded-[20px]">
              <div className={escena}>
                <Image src="/home-nuevo/05-1080.webp" alt="Clase del curso de Personal Trainer en POW Training Club" fill sizes="(min-width: 1024px) 420px, 100vw" className="object-cover" />
              </div>
            </Inclina>
          </Flota>
          <figcaption className="mt-3 text-center text-[13px] font-medium text-home-tinta">Clase en POW Training Club</figcaption>
        </figure>
      </div>
    </section>
  );
}

/** 4 · Así es cursar en IdaClass: seis tarjetas numeradas. */
export function Cursar() {
  return (
    <section id="cursar" className={cn("relative overflow-x-clip scroll-mt-20", bloque)}>
      <Disco className="-right-[200px] top-20 w-[440px] text-[rgb(14_74_99/0.14)]" />
      <div className={envoltura}>
        <Golpe />
        <Revelar as="h2" demora={0.08} className={h2}>
          Así es cursar en IdaClass
        </Revelar>
        <Revelar as="p" demora={0.16} className={bajada}>
          Práctica presencial cada semana, teoría a tu ritmo y acompañamiento hasta que obtengas las habilidades necesarias para
          destacarte como entrenador.
        </Revelar>
        <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {CURSAR.map((c, i) => (
            <li key={c.titulo}>
              <Revelar demora={0.2 + i * 0.06} className="h-full">
                <Card className={cn(tarjetaClara, tarjetaHover, "h-full p-5 lg:p-6")}>
                  <span aria-hidden="true" className="text-[28px] font-light leading-none tracking-[-0.02em] text-home-celeste-hondo">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-[19px] font-bold leading-[1.25] text-home-fondo">{c.titulo}</h3>
                  <p className="mt-2 text-[15px] font-medium leading-[1.6] text-home-tinta lg:text-[16px]">{c.texto}</p>
                </Card>
              </Revelar>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** 6 · Certificados: placa de color con el certificado de muestra. */
export function Certificados() {
  return (
    <section id="certificados" className={cn("relative", bloque)}>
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
            <figcaption className="mt-3 text-center text-[12px] font-medium text-home-blanco/80">Certificado de muestra</figcaption>
          </figure>
          <ul className="mt-7 grid gap-3 lg:col-span-7 lg:col-start-6 lg:row-start-2">
            {CERTIFICADOS.map((c, i) => (
              <Revelar as="li" key={c} demora={0.24 + i * 0.07} className="grid grid-cols-[22px_minmax(0,1fr)] gap-x-3 text-[15px] font-medium leading-[1.45] text-home-blanco lg:text-[16px]">
                <span className="mt-px grid size-[22px] place-content-center rounded-full bg-white text-home-fondo">
                  <IconoTilde className="size-3.5" />
                </span>
                {c}
              </Revelar>
            ))}
          </ul>
        </Revelar>
      </div>
    </section>
  );
}

/** 7 · El bloque de compra otra vez, después del diploma. */
export function Inscripcion() {
  return (
    <section id="inscripcion" className={cn("relative overflow-x-clip", bloque)}>
      <Trama className="-left-10 top-10" />
      <div className={cn(envoltura, "grid gap-7 lg:grid-cols-12 lg:items-center lg:gap-x-6")}>
        <div className="lg:col-span-6">
          <Golpe />
          <Revelar as="h2" demora={0.08} className={h2}>
            Convertite en <strong>Personal Trainer</strong>
          </Revelar>
          <figure className="mt-8 hidden max-w-[400px] lg:block">
            <Flota>
              <Inclina className="rounded-[20px]">
                <div className={escena}>
                  <Image src="/personal-trainer/01-1080.webp" alt="Profe de IdaClass corrigiendo el curl de un alumno del curso de Personal Trainer" fill sizes="400px" className="object-cover" />
                </div>
              </Inclina>
            </Flota>
          </figure>
        </div>
        <Revelar demora={0.16} className="lg:col-span-5 lg:col-start-8">
          <BloqueCompra n={2} />
        </Revelar>
      </div>
    </section>
  );
}

const iniciales = (nombre) =>
  nombre
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

/** 8 · ¿Qué dicen nuestros alumnos?: las reseñas reales de la ficha de Google (las mismas del home). */
export function Testimonios() {
  return (
    <section id="alumnos" className={cn("relative overflow-x-clip", bloque)}>
      <Disco className="-left-[200px] top-20 w-[440px] text-[rgb(14_74_99/0.14)]" />
      <div className={envoltura}>
        <Golpe />
        <Revelar as="h2" demora={0.08} className={h2}>
          ¿Qué dicen nuestros alumnos?
        </Revelar>
        <Revelar as="p" demora={0.16} className={bajada}>
          Experiencias reales, resultados reales, de quienes ya completaron el curso y comenzaron su carrera.
        </Revelar>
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
          <Carril etiqueta="Reseña" siempre className="lg:gap-6">
            {RESENAS.map((r, i) => (
              <li key={r.nombre} className="w-[min(300px,82vw)] lg:w-[calc((100%_-_48px)/3)]">
                <Revelar demora={0.08 + Math.min(i, 3) * 0.06} className="h-full">
                  <Card className={cn(tarjetaClara, tarjetaHover, "flex h-full flex-col p-5 lg:p-6")}>
                    <Estrellas className="mb-3.5" />
                    <blockquote className="flex-1 text-[15px] font-medium leading-[1.7] text-home-fondo lg:text-[16px]">“{r.texto}”</blockquote>
                    <div className="mt-5 flex items-center gap-3 border-t border-[rgb(11_34_51/0.1)] pt-4">
                      <Avatar className="size-11">
                        <AvatarFallback className="bg-[linear-gradient(160deg,#0E4A63,#0B2233)] text-[14px] font-bold text-home-blanco">{iniciales(r.nombre)}</AvatarFallback>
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
        <Revelar as="p" className="mt-8 text-[18px] font-bold leading-[1.35] text-home-fondo lg:text-[20px]">
          Más de 55.000 egresados en Latam. El próximo podés ser vos.
        </Revelar>
      </div>
    </section>
  );
}

/** 9 · Nuestro equipo docente: foto, nombre, formación y área de cada uno (los mismos docentes del home). */
export function EquipoDocente() {
  return (
    <section id="equipo" className={cn("relative overflow-x-clip", bloque)}>
      <Trama className="-right-10 top-1/3" />
      <div className={envoltura}>
        <Golpe />
        <Revelar as="h2" demora={0.08} className={h2}>
          Nuestro <strong>equipo docente</strong>
        </Revelar>
        <Revelar as="p" demora={0.16} className={bajada}>
          Conocé a los referentes del fitness que no solo enseñan, sino que inspiran. Cada uno de nuestros docentes combina
          experiencia práctica con formación académica para que aprendas de los mejores.
        </Revelar>
        <div className="mt-8">
          <Carril etiqueta="Docente" siempre className="lg:gap-6">
            {DOCENTES.map((d, i) => (
              <li key={d.foto} className="w-[min(256px,70vw)] lg:w-[calc((100%_-_72px)/4)]">
                <Revelar demora={0.08 + Math.min(i, 3) * 0.06} className="h-full">
                  <figure className={cn(tarjetaClara, "flex h-full flex-col overflow-hidden")}>
                    <div className="relative aspect-[4/5] bg-[linear-gradient(160deg,#0E4A63,#0B2233)]">
                      <Image src={d.foto} alt={`${d.nombre}, docente de IdaClass`} fill sizes="(min-width: 1024px) 290px, 256px" className="object-cover object-top" />
                    </div>
                    <figcaption className="flex flex-1 flex-col p-4">
                      <span className="self-start rounded-full bg-[rgb(31_179_229/0.14)] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.05em] text-home-celeste-hondo">{AREAS_DOCENTES[d.area]}</span>
                      <span className="mt-2.5 block text-[17px] font-bold leading-[1.25] text-home-fondo">{d.nombre}</span>
                      {d.formacion && <span className="mt-1 block text-[14px] font-medium leading-[1.45] text-home-tinta">{d.formacion}</span>}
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

/** 10 · ¿Tenés dudas? */
export function Dudas() {
  return (
    <section id="dudas" className={cn("relative overflow-x-clip", bloque)}>
      <Disco className="-right-[200px] bottom-0 w-[440px] text-[rgb(14_74_99/0.14)]" />
      <div className={cn(envoltura, "lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-6")}>
        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <Golpe />
          <Revelar as="h2" demora={0.08} className={h2}>
            ¿Tenés dudas? Te respondemos todo.
          </Revelar>
          <Revelar as="p" demora={0.16} className={bajada}>
            Te dejamos respuestas claras para que tomes la decisión con confianza.
          </Revelar>
          <div data-asesor-a-la-vista className="mt-7 hidden lg:flex">
            <BotonAsesor />
          </div>
        </div>
        <Accordion type="single" collapsible className="mt-7 grid gap-2.5 lg:col-span-7 lg:mt-3">
          {PREGUNTAS.map((q, i) => (
            <Revelar key={q.p} demora={0.08 + Math.min(i, 3) * 0.04}>
              <Desplegable value={`p${i}`} titulo={q.p}>
                <p>
                  <Respuesta n={i} />
                </p>
              </Desplegable>
            </Revelar>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

/** 11 · Cierre (noche): la remera como escena y las dos acciones de la página. */
export function Cierre() {
  return (
    <section id="cierre" className={cn("relative overflow-clip pb-14 pt-[110px] lg:pb-24 lg:pt-[170px]", fondoNoche)}>
      <div className={esfumaArriba} />
      <Disco className="-left-[170px] bottom-0 w-[440px] text-[rgb(31_179_229/0.3)]" />
      <div className={cn(envoltura, "grid items-center gap-8 lg:grid-cols-12 lg:gap-6")}>
        <figure className="mx-auto w-full max-w-[380px] lg:col-span-4">
          <Flota>
            <Inclina className="rounded-[18px] lg:rounded-[20px]">
              <div className={escena}>
                <Image src="/personal-trainer/13-980.webp" alt="Espalda de un profe con la remera de IdaClass: Personal Trainer, motiva, entrena, transforma" fill sizes="(min-width: 1024px) 380px, 100vw" className="object-cover" />
              </div>
            </Inclina>
          </Flota>
        </figure>
        <div className="lg:col-span-7 lg:col-start-6">
          <Golpe />
          <Revelar as="h2" demora={0.08} className={cn(h2, "text-home-blanco")}>
            Miles ya dieron el primer paso, <strong>ahora es tu turno</strong>
          </Revelar>
          <Revelar as="p" demora={0.16} className="mt-3 max-w-[62ch] text-[16px] font-medium leading-[1.6] text-home-gris lg:text-[17px]">
            Con 4 certificados y aval internacional, práctica presencial y bolsa de trabajo y pasantías en gimnasios.
          </Revelar>
          <div data-asesor-a-la-vista className="mt-7 flex flex-col gap-3 lg:flex-row">
            <BotonIrCompra className="w-full lg:w-auto" />
            <BotonAsesor variante="verde-borde" className="w-full lg:w-auto" />
          </div>
        </div>
      </div>
    </section>
  );
}
