import Image from "next/image";
import { LOGOS_SEDES } from "@/app/(home)/_components/datos";
import { cn } from "@/lib/utils";
import Registro from "./registro";
import {
  AREAS,
  CIFRAS,
  CINTAS_SEDES,
  EMPRESAS,
  FECHA,
  FOTO_EQUIPO,
  INSTAGRAM,
  INVITADOS,
  LOGO_IDACLASS,
  MOMENTOS,
  PERFILES,
  PREGUNTAS,
  WHATSAPP_HREF,
} from "./datos";

/** Secciones de la landing, en el orden del diseño. Los textos largos van acá; los datos que se repiten, en ./datos. */

const envoltura = "mx-auto w-full max-w-[1200px] px-5 sm:px-6";
// Fondo de puntitos celestes de la portada, la ilustración y el ecosistema.
const puntos = "bg-stream-fondo bg-[radial-gradient(rgba(125,211,252,0.14)_1px,transparent_1.6px)] bg-[length:28px_28px] bg-top";
const h2 = "text-[clamp(30px,3.6vw,44px)] font-bold leading-[1.1]";
const volanta = "text-[15px] font-bold tracking-[0.3px]";

function BotonRegistro({ children, grande, className }) {
  return (
    <a
      href="#registro"
      className={cn(
        "inline-flex items-center justify-center rounded-xl bg-sky-400 text-center font-bold text-stream-fondo transition-colors hover:bg-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300",
        grande ? "px-[30px] py-[18px] text-lg" : "px-[22px] py-3.5 text-base",
        className
      )}
    >
      {children}
    </a>
  );
}

function PuntoEnVivo() {
  return (
    <span aria-hidden="true" className="relative size-[9px] shrink-0 rounded-full bg-white">
      <span className="absolute inset-0 rounded-full bg-white motion-safe:animate-stream-pulso" />
    </span>
  );
}

/** Barra fija de arriba: logo, la etiqueta de la generación 2027 y el botón al formulario. */
export function Barra() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-stream-fondo/[0.94] backdrop-blur-sm">
      <div className={cn(envoltura, "flex items-center justify-between gap-3 py-3 sm:py-3.5")}>
        <div className="flex min-w-0 items-center gap-3.5">
          <a href="#inicio" className="shrink-0">
            <Image src={LOGO_IDACLASS.src} width={LOGO_IDACLASS.width} height={LOGO_IDACLASS.height} alt="IdaClass Academy" loading="eager" className="h-9 w-auto sm:h-10" />
          </a>
          <span className="hidden rounded-full border border-sky-300/40 px-2.5 py-[5px] text-xs font-semibold uppercase tracking-[1.5px] text-sky-300 lg:inline-block">
            Nueva Generación de Entrenadores 2027
          </span>
        </div>
        <a
          href="#registro"
          className="inline-flex min-h-11 shrink-0 items-center rounded-[10px] bg-sky-400 px-4 text-sm font-bold text-stream-fondo transition-colors hover:bg-sky-300 sm:px-5 sm:text-[15px]"
        >
          Reservá tu lugar<span className="hidden sm:inline">&nbsp;gratis</span>
        </a>
      </div>
    </header>
  );
}

/** Portada: el stream, la fecha, el formulario y las cifras de IdaClass. */
export function Portada() {
  const datos = [
    ["Fecha", FECHA.dia],
    ["Hora", FECHA.hora],
    ["Duración", FECHA.duracion],
  ];
  return (
    <section id="inicio" className={puntos}>
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-12 px-5 py-12 min-[901px]:gap-14 min-[901px]:px-6 min-[901px]:py-20">
        <div className="flex min-w-0 max-w-[620px] flex-[1_1_420px] flex-col gap-[22px]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-md bg-orange-500 px-3 py-[7px] text-[13px] font-bold uppercase tracking-[1px] text-white">
              <PuntoEnVivo />
              Stream en vivo
            </span>
            <span className="text-[15px] font-semibold tracking-[0.3px] text-sky-300">Lanzamiento oficial · Ciclo IdaClass 2027</span>
          </div>
          <h1 className="text-[clamp(34px,4.6vw,58px)] font-bold uppercase leading-[1.04]">
            Descubrí cómo destacarte en una industria que <span className="italic text-sky-400">crece.</span>
          </h1>
          <p className="max-w-[560px] text-lg leading-[1.55] text-stream-texto">
            Conocé las nuevas reglas del fitness, descubrí las competencias que demanda el mercado y aprendé cómo prepararte para las
            oportunidades profesionales de 2027.
          </p>
          <dl className="grid max-w-[560px] grid-cols-3 gap-px overflow-hidden rounded-xl border border-sky-300/25 bg-sky-300/25">
            {datos.map(([termino, valor]) => (
              <div key={termino} className="flex flex-col gap-1 bg-stream-fondo px-3 py-3.5 sm:px-4">
                <dt className="text-xs font-semibold uppercase tracking-[1px] text-sky-300">{termino}</dt>
                <dd className="text-[15px] font-bold sm:text-[17px]">{valor}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center gap-3">
            <BotonRegistro>Reservá tu lugar gratis →</BotonRegistro>
            <a href="#por-que" className="px-1.5 py-3.5 text-[15px] font-semibold text-white transition-colors hover:text-sky-300">
              Por qué no te lo podés perder ↓
            </a>
          </div>
        </div>

        <Registro />
      </div>

      <div className="border-t border-white/10 bg-stream-fondo/[0.88]">
        <ul className={cn(envoltura, "grid grid-cols-2 gap-5 py-7 lg:grid-cols-4")}>
          {CIFRAS.map((c) => (
            <li key={c.valor}>
              <p className="text-[28px] font-bold leading-tight text-sky-400 sm:text-4xl">{c.valor}</p>
              <p className="mt-1 text-sm text-stream-gris">{c.texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** El manifiesto. */
export function Manifiesto() {
  return (
    <section id="por-que" className="bg-stream-hondo">
      <div className="mx-auto flex max-w-[1000px] flex-col gap-6 px-5 py-16 sm:px-6 sm:py-20">
        <p className={cn(volanta, "text-sky-300")}>El manifiesto</p>
        <h2 className="text-[clamp(28px,3.4vw,42px)] font-bold leading-[1.1]">
          La batalla por la salud ya se ganó.
          <span className="mt-3 block text-[0.62em] font-semibold leading-[1.3] text-sky-400">Conocé y preparate para el nuevo desafío.</span>
        </h2>
        <div className="grid gap-7 md:grid-cols-2">
          <p className="text-lg leading-[1.65] text-stream-texto">
            <strong className="text-white">El fitness cambió para siempre.</strong> Nuevos clientes, nuevas reglas, nuevas oportunidades. El
            desafío ya no es que las personas empiecen a entrenar: es que puedan sostenerlo.
          </p>
          <p className="text-lg leading-[1.65] text-stream-texto">
            En una industria con cada vez más oferta, el mayor diferencial es la experiencia y el vínculo. El valor de los gimnasios y
            entrenadores está en aplicar conocimiento, entender personas y acompañar procesos reales.
          </p>
        </div>
        <p className="border-t border-white/[0.12] pt-7 text-[21px] font-semibold leading-[1.4] sm:text-2xl">
          Hace 25 años empezamos a profesionalizar el entrenamiento.{" "}
          <span className="text-sky-400">Hoy convocamos a la industria para dar el próximo paso.</span>
        </p>
      </div>
    </section>
  );
}

/** Ilustración del cuarto momento: birrete de graduación sobre una mancuerna. */
function Birrete() {
  return (
    <div className={cn(puntos, "flex h-full items-center justify-center")}>
      <svg
        role="img"
        aria-label="Birrete de graduación sobre una mancuerna: formación de calidad en fitness"
        width="240"
        height="160"
        viewBox="0 0 240 160"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polygon points="120,18 198,46 120,74 42,46" fill="rgba(56,189,248,0.18)" stroke="#38BDF8" strokeWidth="4" />
        <path d="M78 60 v22 c0 12 84 12 84 0 v-22" stroke="#FFFFFF" strokeWidth="4" />
        <path d="M120 46 L184 60 V90" stroke="#7DD3FC" strokeWidth="3" />
        <circle cx="184" cy="95" r="5" fill="#7DD3FC" />
        <line x1="74" y1="128" x2="166" y2="128" stroke="#FFFFFF" strokeWidth="5" />
        <rect x="62" y="112" width="10" height="32" rx="3" stroke="#FFFFFF" strokeWidth="4" />
        <rect x="48" y="117" width="10" height="22" rx="3" stroke="#FFFFFF" strokeWidth="4" />
        <rect x="168" y="112" width="10" height="32" rx="3" stroke="#FFFFFF" strokeWidth="4" />
        <rect x="182" y="117" width="10" height="22" rx="3" stroke="#FFFFFF" strokeWidth="4" />
      </svg>
    </div>
  );
}

/** Cómo es el stream: 4 momentos clave. */
export function Como() {
  return (
    <section id="como" className="bg-stream-claro text-slate-900">
      <div className={cn(envoltura, "flex flex-col gap-8 py-16 sm:py-[72px]")}>
        <div className="flex max-w-[760px] flex-col gap-3">
          <h2 className={cn(h2, "text-stream-fondo")}>2 horas en vivo. 4 momentos clave.</h2>
          <p className="text-lg leading-[1.55] text-slate-600">
            Vas a entender cómo funciona realmente la industria hoy, para posicionarte y crecer de verdad.
          </p>
        </div>
        {/* De a 4 desde que cada tarjeta llega a 260px de ancho, como en el diseño; antes, de a 2 (y no 3 + 1 suelta). */}
        <ul className="grid gap-6 sm:grid-cols-2 min-[1160px]:grid-cols-4">
          {MOMENTOS.map((m) => (
            <li key={m.numero} className="flex flex-col overflow-hidden rounded-2xl bg-white">
              <div className="relative h-[200px]">
                {m.foto ? (
                  <Image
                    src={m.foto}
                    alt={m.alt}
                    fill
                    sizes="(min-width: 1160px) 270px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                    style={{ objectPosition: m.encuadre }}
                  />
                ) : (
                  <Birrete />
                )}
              </div>
              <div className="flex flex-col gap-2 p-5">
                <p className="flex items-center gap-3 text-sky-700">
                  <span className="text-[44px] font-bold leading-none">{m.numero}</span>
                  <span className="border-l border-slate-300 pl-3 text-xs font-bold uppercase tracking-[1.5px]">{m.etiqueta}</span>
                </p>
                <h3 className="text-xl font-bold leading-[1.25] text-stream-fondo">{m.titulo}</h3>
                <p className="text-[15px] leading-normal text-slate-600">{m.texto}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// Esfumado de los bordes de la foto del equipo, como en el diseño.
const esfumado = "radial-gradient(ellipse 72% 78% at 50% 48%, #000 62%, rgba(0,0,0,0.75) 76%, transparent 98%)";

/** Qué se presenta: las 4 áreas de formación. */
export function Que() {
  return (
    <section id="que" className="bg-stream-fondo">
      <div className={cn(envoltura, "flex flex-col gap-8 py-16 sm:py-[72px]")}>
        <div className="flex flex-wrap items-center gap-6">
          <div className="relative z-[1] flex min-w-0 max-w-[480px] flex-[1_1_360px] flex-col gap-3">
            <p className={cn(volanta, "text-sky-300")}>¿Qué vas a descubrir?</p>
            <h2 className={h2}>4 áreas de formación. Un nuevo estándar profesional.</h2>
            <p className="text-lg leading-[1.55] text-stream-texto">
              Por primera vez, IdaClass presentará las competencias que integrarán su nuevo modelo de formación para la generación 2027 y
              cómo impactará esto en el mercado.
            </p>
          </div>
          <div className="relative mx-auto aspect-[16/10] w-full min-w-0 max-w-[580px] flex-[1.6_1_480px]">
            <Image
              src={FOTO_EQUIPO.src}
              alt={FOTO_EQUIPO.alt}
              fill
              sizes="(min-width: 640px) 580px, 100vw"
              className="object-cover"
              style={{ objectPosition: "50% 35%", maskImage: esfumado, WebkitMaskImage: esfumado }}
            />
          </div>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {AREAS.map((a) => (
            <li key={a.numero} className="flex flex-col gap-2.5 rounded-2xl border border-sky-300/30 bg-white/[0.03] px-[22px] py-5">
              <span className="text-[44px] font-bold leading-none text-sky-400">{a.numero}</span>
              <h3 className="text-[22px] font-bold">{a.titulo}</h3>
              <p className="text-[15px] leading-normal text-stream-gris">{a.texto}</p>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.12] pt-6">
          <p className="text-[17px] leading-normal text-stream-texto">
            Se presentan por primera vez, de la mano de expertos invitados, el <strong className="text-white">{FECHA.areas}</strong>. Solo en
            vivo.
          </p>
          <BotonRegistro>Quiero estar ahí →</BotonRegistro>
        </div>
      </div>
    </section>
  );
}

/** Para quién es. */
export function ParaVos() {
  return (
    <section className="bg-stream-claro text-slate-900">
      <div className={cn(envoltura, "flex flex-col gap-7 py-16 sm:py-[72px]")}>
        <h2 className={cn(h2, "text-stream-fondo")}>Esto es para vos si…</h2>
        <ul className="grid gap-5 md:grid-cols-3">
          {PERFILES.map((p) => (
            <li key={p.quiero} className="flex flex-col gap-3.5 rounded-2xl bg-stream-fondo p-7">
              <span className="text-[13px] font-bold uppercase tracking-[1px] text-stream-gris">Si querés…</span>
              <h3 className="text-2xl font-bold text-white">{p.quiero}</h3>
              <span aria-hidden="true" className="h-px bg-white/[0.12]" />
              <span className="text-[13px] font-bold uppercase tracking-[1px] text-sky-300">Vas a descubrir…</span>
              <p className="text-[17px] leading-normal text-stream-texto">{p.descubris}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Invitados especiales. */
export function Invitados() {
  return (
    <section className="bg-white text-slate-900">
      <div className={cn(envoltura, "flex flex-col gap-8 py-16 sm:py-[72px]")}>
        <div className="flex max-w-[760px] flex-col gap-3">
          <p className={cn(volanta, "text-sky-700")}>Invitados especiales</p>
          <h2 className={cn(h2, "text-stream-fondo")}>Aprendé de quienes conocen la industria desde adentro.</h2>
          <p className="text-lg leading-[1.55] text-slate-600">
            Un encuentro que reúne a especialistas, consultores, operadores de gimnasios y profesionales para analizar el presente y el
            futuro del fitness.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-5 lg:grid-cols-4">
          {INVITADOS.map((i) => (
            <li key={i.nombre} className="flex flex-col gap-2.5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] bg-slate-200">
                <Image src={i.foto} alt={i.nombre} fill sizes="(min-width: 1024px) 276px, 50vw" className="object-cover object-[50%_20%]" />
              </div>
              <p className="text-[17px] font-bold leading-snug text-stream-fondo">{i.nombre}</p>
              <p className="-mt-1 text-sm leading-snug text-slate-600">{i.rol}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Cinta de logos que corre sola: la pista va dos veces para que no tenga corte, y la copia queda oculta para lectores de pantalla. */
function Cinta({ items, duracion, vuelve, children }) {
  return (
    <div className="group/cinta min-w-0 overflow-hidden [mask-image:linear-gradient(90deg,transparent_0,#000_7%,#000_93%,transparent_100%)]">
      <ul
        style={{ "--le-marquee-duration": duracion }}
        className={cn(
          "flex w-max motion-safe:animate-le-marquee group-hover/cinta:[animation-play-state:paused]",
          vuelve && "[animation-direction:reverse]"
        )}
      >
        {[false, true].map((copia) =>
          items.map((item) => (
            <li key={`${item.slug}-${copia}`} aria-hidden={copia || undefined} className="mr-3 shrink-0">
              {children(item, copia)}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

function Fila({ arriba, destacado, abajo, children }) {
  return (
    <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
      <div className="flex min-w-0 flex-[0_1_260px] flex-col gap-1.5">
        <p className="text-[17px] text-stream-texto">{arriba}</p>
        <p className="text-[38px] font-bold leading-[1.1] text-sky-400">{destacado}</p>
        <p className="text-[15px] text-stream-gris">{abajo}</p>
      </div>
      <div className="min-w-0 flex-[1_1_560px]">{children}</div>
    </div>
  );
}

const logoPorSlug = Object.fromEntries(LOGOS_SEDES.map((l) => [l.slug, l]));
const cintasSedes = CINTAS_SEDES.map((fila) => fila.map((slug) => logoPorSlug[slug]));

/** El ecosistema: la red de gimnasios y las empresas que acompañan. */
export function Ecosistema() {
  return (
    <section id="ecosistema" className={cn(puntos, "border-t border-white/[0.08]")}>
      <div className={cn(envoltura, "flex flex-col gap-9 py-16 sm:py-20")}>
        <div className="flex flex-col items-center gap-[18px] text-center">
          <h2 className="max-w-[900px] text-[clamp(30px,4vw,52px)] font-medium leading-[1.1]">
            Juntos construimos el ecosistema de la <strong className="font-bold text-sky-400">Nueva Generación 2027.</strong>
          </h2>
          <p className="max-w-[820px] text-lg leading-[1.6] text-stream-texto">
            Gimnasios, empresas e instituciones conectados por un mismo propósito: elevar el nivel profesional y potenciar el crecimiento de
            toda la industria fitness.
          </p>
        </div>

        <Fila arriba="La red de gimnasios" destacado="+50 sedes" abajo="en Latam">
          <div className="flex flex-col gap-2">
            {cintasSedes.map((logos, i) => (
              <Cinta key={i} items={logos} duracion={i === 1 ? "50s" : "45s"} vuelve={i === 1}>
                {(logo, copia) => (
                  <div className="flex h-20 w-[168px] items-center justify-center rounded-xl bg-white px-3.5 py-2">
                    <div className="relative h-16 w-full">
                      <Image src={logo.src} alt={copia ? "" : logo.nombre} fill sizes="140px" className="object-contain" />
                    </div>
                  </div>
                )}
              </Cinta>
            ))}
          </div>
        </Fila>

        <span aria-hidden="true" className="h-px bg-white/[0.12]" />

        <Fila arriba="Empresas e instituciones" destacado="que acompañan" abajo="Club de Beneficios 2027">
          <Cinta items={EMPRESAS} duracion="35s">
            {(empresa, copia) => (
              <div className="flex h-[84px] w-[180px] items-center justify-center rounded-xl bg-white px-3.5">
                {empresa.cuadrado ? (
                  <Image src={empresa.src} alt={copia ? "" : empresa.nombre} width={72} height={72} className="size-[72px] rounded-[10px] object-cover" />
                ) : (
                  <div className="relative w-full" style={{ height: empresa.alto }}>
                    <Image src={empresa.src} alt={copia ? "" : empresa.nombre} fill sizes="152px" className="object-contain" />
                  </div>
                )}
              </div>
            )}
          </Cinta>
        </Fila>
      </div>
    </section>
  );
}

/** Cierre con el último botón y las preguntas frecuentes. */
export function Cierre() {
  return (
    <section className="bg-gradient-to-b from-stream-cierre to-stream-fondo">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-12 px-5 py-[72px] sm:px-6 sm:py-[88px]">
        <div className="flex flex-col items-center gap-5 text-center">
          <h2 className="max-w-[900px] text-[clamp(32px,4.4vw,54px)] font-bold uppercase leading-[1.08]">
            Las oportunidades cambian. <span className="text-sky-400">Tu preparación también debería hacerlo.</span>
          </h2>
          <p className="max-w-[680px] text-[19px] leading-[1.55] text-stream-texto">
            Sé parte del lanzamiento oficial de la Nueva Generación IdaClass 2027 y descubrí cómo prepararte para el futuro del fitness.
          </p>
          <BotonRegistro grande>Reservá tu lugar gratis →</BotonRegistro>
          <p className="text-sm text-stream-gris">{FECHA.cierre}</p>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="text-center text-[22px] font-bold">Preguntas frecuentes</h3>
          <div className="grid items-start gap-3 md:grid-cols-2">
            {PREGUNTAS.map((p) => (
              <details key={p.pregunta} className="group rounded-xl border border-white/[0.12] bg-white/5 px-5 py-4">
                <summary className="flex cursor-pointer list-none justify-between gap-4 text-base font-semibold text-white [&::-webkit-details-marker]:hidden">
                  {p.pregunta}
                  <span aria-hidden="true" className="text-sky-300 transition-transform group-open:rotate-180">
                    ▾
                  </span>
                </summary>
                <p className="mt-2.5 text-[15px] leading-[1.6] text-stream-texto">{p.respuesta}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Pie propio de la landing (el del sitio no se muestra en /eventos). */
export function Pie() {
  return (
    <footer className="border-t border-white/[0.08] bg-stream-hondo">
      <div className={cn(envoltura, "flex flex-wrap items-center justify-between gap-4 py-7 text-sm text-stream-gris")}>
        <p>© 2026 IdaClass Academy · Lanzamiento Nueva Generación 2027</p>
        <div className="flex flex-wrap gap-5">
          <a href={INSTAGRAM.href} target="_blank" rel="noopener noreferrer" className="text-sky-400 transition-colors hover:text-sky-300">
            {INSTAGRAM.usuario}
          </a>
          <a href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" className="text-sky-400 transition-colors hover:text-sky-300">
            Contactar por WhatsApp →
          </a>
        </div>
      </div>
    </footer>
  );
}
