import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Piezas compartidas del home: ancho de página, títulos, botones, el "golpe" celeste entre bloques,
 * el disco de fondo (anillos de un disco de barra) y los íconos de línea del demo.
 */

// Ancho de página: 16 px de margen en el celu, 32–64 px en compu, hasta 1240 px.
export const envoltura =
  "relative z-[1] mx-auto w-[min(100%_-_32px,1240px)] lg:w-[min(100%_-_2*clamp(32px,4vw,64px),1240px)]";
export const bloque = "py-9 lg:py-[72px]";

export const h2 =
  "font-light text-[length:clamp(29px,2vw_+_22px,52px)] leading-[1.08] tracking-[-0.022em] max-w-[24ch] [text-wrap:balance] text-home-fondo [&_strong]:font-bold [&_strong]:tracking-[-0.03em]";
export const bajada = "mt-3 max-w-[62ch] text-[16px] lg:text-[17px] leading-[1.6] font-medium text-home-tinta";

// Superficies
export const tarjetaClara =
  "rounded-2xl bg-white border border-[rgb(11_34_51/0.10)] shadow-[0_1px_2px_rgb(11_34_51/0.07),0_16px_36px_-14px_rgb(14_74_99/0.38)]";
export const tarjetaHover =
  "lg:transition-[translate,box-shadow,border-color] lg:duration-200 lg:hover:-translate-y-1 lg:hover:border-[rgb(31_179_229/0.45)] lg:hover:shadow-[0_2px_4px_rgb(11_34_51/0.06),0_30px_60px_-20px_rgb(14_74_99/0.42)]";

// Fondos de los bloques: luz casi blanca con resplandores, y noche petróleo con resplandor celeste.
export const fondoNoche =
  "bg-[radial-gradient(56%_48%_at_80%_42%,rgb(31_179_229/0.22),transparent_72%),radial-gradient(50%_42%_at_6%_86%,rgb(14_74_99/0.9),transparent_76%),linear-gradient(180deg,#0B2233_0%,#0C2C41_100%)]";
// Esfumados de noche a luz pasando por el celeste de la marca (clases literales: Tailwind no ve las armadas con template strings).
export const esfumaAbajo =
  "pointer-events-none absolute inset-x-0 bottom-0 h-[112px] lg:h-[170px] bg-[linear-gradient(180deg,rgb(11_34_51/0)_0%,#0C3148_14%,#0E4460_28%,#1C6083_44%,#4A8FB3_60%,#8CBDD7_74%,#C2DDEB_86%,#DFEDF5_94%,#ECF3F8_100%)]";
export const esfumaArriba =
  "pointer-events-none absolute inset-x-0 top-0 h-[112px] lg:h-[170px] bg-[linear-gradient(0deg,rgb(11_34_51/0)_0%,#0C3148_14%,#0E4460_28%,#1C6083_44%,#4A8FB3_60%,#8CBDD7_74%,#C2DDEB_86%,#DFEDF5_94%,#ECF3F8_100%)]";

const btnBase =
  "group/btn relative isolate h-auto min-h-[54px] overflow-hidden gap-2.5 rounded-[14px] px-[22px] text-[16px] font-bold leading-[1.2] text-home-fondo whitespace-normal text-center transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-home-celeste focus-visible:ring-offset-2";
const variantes = {
  celeste:
    "bg-[linear-gradient(180deg,#45C6EF_0%,#1FB3E5_55%,#15A2D3_100%)] hover:bg-[linear-gradient(180deg,#45C6EF_0%,#1FB3E5_55%,#15A2D3_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_2px_4px_rgb(2_10_18/0.4),0_10px_24px_-10px_rgb(31_179_229/0.65)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_2px_4px_rgb(2_10_18/0.4),0_16px_32px_-10px_rgb(31_179_229/0.8)]",
  verde:
    "bg-[linear-gradient(180deg,#3BE07A_0%,#25D366_55%,#1EBE5A_100%)] hover:bg-[linear-gradient(180deg,#3BE07A_0%,#25D366_55%,#1EBE5A_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_2px_4px_rgb(2_10_18/0.4),0_10px_24px_-10px_rgb(37_211_102/0.55)] hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_2px_4px_rgb(2_10_18/0.4),0_16px_36px_-10px_rgb(37_211_102/0.8)]",
  "verde-borde":
    "border border-home-verde bg-[rgb(37_211_102/0.08)] text-home-blanco hover:bg-[rgb(37_211_102/0.16)] [&_svg]:text-home-verde",
  borde:
    "border border-[rgb(245_248_251/0.25)] bg-[rgb(245_248_251/0.06)] text-home-blanco hover:bg-[rgb(245_248_251/0.12)]",
};

/** Las clases del botón, para usarlas también en uno de verdad (el de pagar, en app/checkout). */
export const claseBoton = (variante = "celeste") => cn(btnBase, variantes[variante]);

/** Botón del home sobre el Button de shadcn (asChild: siempre es un link). */
export function BotonHome({ variante = "celeste", brillo = false, className, children, ...props }) {
  return (
    <Button asChild className={cn(claseBoton(variante), className)}>
      <a {...props}>
        {brillo && variante !== "verde-borde" && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 -translate-x-[120%] bg-[linear-gradient(105deg,transparent_35%,rgb(255_255_255/0.45)_50%,transparent_65%)] motion-safe:animate-home-brillo"
          />
        )}
        {children}
      </a>
    </Button>
  );
}

/** La raya celeste que abre cada bloque. */
export function Golpe({ className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mb-7 block h-1 w-16 rounded-full bg-[linear-gradient(90deg,#1FB3E5,#0A76A3)] shadow-[0_0_12px_1px_rgb(31_179_229/0.35)]",
        className
      )}
    />
  );
}

/** Anillos de un disco de barra, girando muy lento detrás de las escenas y en las esquinas. */
export function Disco({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 600"
      fill="none"
      stroke="currentColor"
      className={cn("pointer-events-none absolute aspect-square motion-safe:animate-home-gira", className)}
    >
      <circle cx="300" cy="300" r="298" />
      <circle cx="300" cy="300" r="264" strokeWidth="10" strokeDasharray="1.5 16.93" opacity=".9" />
      <circle cx="300" cy="300" r="228" />
      <circle cx="300" cy="300" r="150" strokeWidth="26" opacity=".3" />
      <circle cx="300" cy="300" r="92" />
      <circle cx="300" cy="300" r="38" strokeWidth="2" />
    </svg>
  );
}

/** Trama de puntos que se pierde hacia los bordes. */
export function Trama({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute h-80 w-[min(70vw,620px)] bg-[radial-gradient(circle,rgb(11_34_51/0.2)_1px,transparent_1.6px)] bg-[length:20px_20px] [mask-image:radial-gradient(closest-side,#000,transparent)]",
        className
      )}
    />
  );
}

const trazo = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" };

export function IconoWhatsApp({ className }) {
  return (
    <svg viewBox="0 0 24 24" {...trazo} strokeWidth="1.8" aria-hidden="true" className={cn("size-5 shrink-0", className)}>
      <path d="M4 20l1.2-3.6A8.2 8.2 0 1 1 8 19.1L4 20z" />
      <path d="M9.3 8.3c.3-.4.6-.4.9-.4h.4c.2 0 .4.1.5.4l.6 1.4c.1.2 0 .4-.1.6l-.5.6c.6 1.1 1.4 1.9 2.5 2.5l.6-.5c.2-.1.4-.2.6-.1l1.4.6c.3.1.4.3.4.5v.4c0 .3-.1.6-.4.9-.5.4-1.4.6-2.8 0a7.7 7.7 0 0 1-3.7-3.7c-.6-1.4-.4-2.3 0-2.8z" />
    </svg>
  );
}

export function IconoTilde({ className }) {
  return (
    <svg viewBox="0 0 24 24" {...trazo} strokeWidth="2.6" aria-hidden="true" className={className}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function IconoArea({ nombre, className }) {
  const paths = {
    pesa: <path d="M6.5 7.5v9M17.5 7.5v9M3.8 10v4M20.2 10v4M6.5 12h11" />,
    corazon: (
      <>
        <path d="M12 19.5s-7-4.3-7-9.6A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.3c0 5.3-7 9.6-7 9.6z" />
        <path d="M8.6 12.2h1.9l1-1.8 1.6 3.4 1-1.6h1.6" />
      </>
    ),
    personas: (
      <>
        <circle cx="9" cy="8.2" r="3" />
        <path d="M3.6 19c.6-3 2.8-5 5.4-5s4.8 2 5.4 5" />
        <circle cx="16.6" cy="9.2" r="2.4" />
        <path d="M15.8 14.1c2.3.3 4 2 4.6 4.6" />
      </>
    ),
    maletin: (
      <>
        <rect x="3.5" y="7.5" width="17" height="12" rx="2.5" />
        <path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17M12 11.3v2.4" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" {...trazo} strokeWidth="1.6" aria-hidden="true" className={className}>
      {paths[nombre]}
    </svg>
  );
}

/** Mano que señala hacia abajo. */
export function IconoMano({ className }) {
  return (
    <svg viewBox="0 0 24 24" {...trazo} strokeWidth="1.6" aria-hidden="true" className={className}>
      <path d="M8 9.6v10.3a1.6 1.6 0 0 0 3.2 0v-7.4" />
      <path d="M11.2 14a1.5 1.5 0 0 0 3 0v-2.2" />
      <path d="M14.2 13.4a1.45 1.45 0 0 0 2.9 0v-2" />
      <path d="M17.1 12.4a1.4 1.4 0 0 0 2.8 0V8a5 5 0 0 0-5-5h-3.2a5 5 0 0 0-4 2L4.4 9a1.5 1.5 0 0 0 2.4 1.8L8 9.6" />
    </svg>
  );
}

export function Estrellas({ className }) {
  return (
    <svg viewBox="0 0 100 20" aria-hidden="true" className={cn("h-4 w-20 text-[#F4B400]", className)}>
      {[10, 30, 50, 70, 90].map((x) => (
        <path
          key={x}
          fill="currentColor"
          transform={`translate(${x - 10} 0)`}
          d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L1.5 7.7l5.9-.8z"
        />
      ))}
    </svg>
  );
}
