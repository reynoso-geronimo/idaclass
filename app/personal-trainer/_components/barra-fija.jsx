"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { IconoWhatsApp } from "@/app/(home)/_components/ui";
import { BotonAsesor, BotonIrCompra, linkAsesor, useCompra } from "./compra";

/**
 * Las dos acciones siempre a la vista, una vez que los botones del bloque de compra de la portada salieron de pantalla.
 * Celu: barra abajo con el asesor e "Inscribirme ahora" (lleva al bloque de compra más cercano).
 * Compu: el asesor flotante. Se van mientras se ve un bloque de compra, otro botón de asesor o el footer.
 */
export default function BarraFija() {
  const { sede } = useCompra();
  const [paso, setPaso] = useState(false);
  const [tapado, setTapado] = useState(false);

  useEffect(() => {
    const portada = document.querySelector('[data-compra-botones="1"]');
    const zonas = [...document.querySelectorAll('[data-compra="2"], [data-asesor-a-la-vista], body > footer, footer')];
    const vistos = new Set();
    const ioPortada = new IntersectionObserver(([e]) => setPaso(!e.isIntersecting && e.boundingClientRect.top < 0));
    const ioZonas = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => (e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)));
      setTapado(vistos.size > 0);
    });
    if (portada) ioPortada.observe(portada);
    zonas.forEach((z) => ioZonas.observe(z));
    return () => {
      ioPortada.disconnect();
      ioZonas.disconnect();
    };
  }, []);

  const visible = paso && !tapado;

  return (
    <>
      <div
        aria-hidden={!visible}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-[rgb(245_248_251/0.12)] bg-home-hondo px-3 pb-[calc(10px+env(safe-area-inset-bottom))] pt-2.5 transition-transform duration-300 lg:hidden",
          visible ? "translate-y-0" : "pointer-events-none translate-y-full"
        )}
      >
        <BotonAsesor tabIndex={visible ? 0 : -1} className="min-h-[50px] shrink-0 basis-[118px] px-3 text-[14px]">
          Asesor
        </BotonAsesor>
        <BotonIrCompra tabIndex={visible ? 0 : -1} className="min-h-[50px] flex-1 px-3 text-[15px]" />
      </div>

      <a
        href={linkAsesor(sede)}
        target="_blank"
        rel="noopener"
        aria-hidden={!visible}
        tabIndex={visible ? 0 : -1}
        className={cn(
          "fixed bottom-6 right-6 z-40 hidden min-h-14 items-center gap-2.5 rounded-full bg-[linear-gradient(180deg,#3BE07A_0%,#25D366_55%,#1EBE5A_100%)] pl-[18px] pr-[22px] text-[15px] font-bold text-home-fondo shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_2px_4px_rgb(2_10_18/0.4),0_10px_24px_-10px_rgb(37_211_102/0.55)] transition-[opacity,transform,box-shadow] duration-300 hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_2px_4px_rgb(2_10_18/0.4),0_16px_36px_-10px_rgb(37_211_102/0.8)] lg:inline-flex",
          visible ? "scale-100 opacity-100" : "pointer-events-none scale-90 opacity-0"
        )}
      >
        <IconoWhatsApp className="size-[22px]" />
        Hablar con un asesor
      </a>
    </>
  );
}
