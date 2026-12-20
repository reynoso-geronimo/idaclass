"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Fila deslizable del celu (con imán y flechas) que en compu pasa a ser la grilla que diga `className`.
 * Con `siempre`, sigue siendo fila deslizable (con flechas) también en compu.
 * Cada hijo debe ser un <li> con su ancho de celu (p. ej. "w-[300px] lg:w-auto").
 */
export default function Carril({ etiqueta = "elemento", oscuro = false, siempre = false, className, children }) {
  const fila = useRef(null);
  const [borde, setBorde] = useState({ inicio: true, fin: false });

  const medir = useCallback(() => {
    const el = fila.current;
    if (!el) return;
    setBorde({ inicio: el.scrollLeft <= 4, fin: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [medir]);

  const mover = (dir) => {
    const el = fila.current;
    if (!el) return;
    const paso = el.firstElementChild?.getBoundingClientRect().width || el.clientWidth * 0.8;
    el.scrollBy({ left: dir * (paso + 12), behavior: "smooth" });
  };

  const flecha = cn(
    "grid size-11 place-content-center rounded-full border transition disabled:opacity-40",
    oscuro
      ? "border-[rgb(245_248_251/0.2)] bg-[rgb(245_248_251/0.06)] text-home-blanco"
      : "border-[rgb(11_34_51/0.1)] bg-white text-home-fondo shadow-[0_1px_2px_rgb(11_34_51/0.07),0_8px_20px_-10px_rgb(14_74_99/0.38)]"
  );

  return (
    <div>
      <ul
        ref={fila}
        onScroll={medir}
        tabIndex={0}
        className={cn(
          "-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-10 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          siempre ? "lg:mx-0 lg:scroll-px-0 lg:px-0" : "lg:mx-0 lg:grid lg:snap-none lg:overflow-visible lg:px-0 lg:pb-0",
          "[&>li]:shrink-0 [&>li]:snap-start",
          className
        )}
      >
        {children}
      </ul>
      <div className={cn("-mt-6 flex gap-3", !siempre && "lg:hidden")}>
        <button type="button" className={flecha} onClick={() => mover(-1)} disabled={borde.inicio} aria-label={`${etiqueta} anterior`}>
          <ChevronLeft className="size-5" />
        </button>
        <button type="button" className={flecha} onClick={() => mover(1)} disabled={borde.fin} aria-label={`${etiqueta} siguiente`}>
          <ChevronRight className="size-5" />
        </button>
      </div>
    </div>
  );
}
