"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { PROGRAMA_HREF } from "./datos";
import { linkWhatsApp, usePedido } from "./pedido";
import { BotonHome, IconoWhatsApp } from "./ui";

/**
 * WhatsApp siempre a la vista, una vez que los botones de la portada salieron de pantalla.
 * Celu: barra abajo con el asesor y el programa. Compu: botón verde flotante con palabras.
 * Se van mientras se ve el footer o el cierre de preguntas (que ya tiene sus propios botones).
 */
export default function WhatsAppFijo() {
  const { situacion } = usePedido();
  const [paso, setPaso] = useState(false); // ya pasó la portada
  const [tapado, setTapado] = useState(false); // se ve el footer o el cierre

  useEffect(() => {
    const portada = document.getElementById("acciones-portada");
    const cierres = [document.getElementById("otra-pregunta"), document.querySelector("body > footer, footer")].filter(Boolean);
    const vistos = new Set();

    const ioPortada = new IntersectionObserver(([e]) => {
      // pasó cuando los botones salieron por arriba (no cuando todavía no se llegó a ellos)
      setPaso(!e.isIntersecting && e.boundingClientRect.top < 0);
    });
    const ioCierres = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => (e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target)));
      setTapado(vistos.size > 0);
    });
    if (portada) ioPortada.observe(portada);
    cierres.forEach((c) => ioCierres.observe(c));
    return () => {
      ioPortada.disconnect();
      ioCierres.disconnect();
    };
  }, []);

  const visible = paso && !tapado;
  const href = linkWhatsApp("asesor", situacion);

  return (
    <>
      {/* celu */}
      <div
        aria-hidden={!visible}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-[rgb(245_248_251/0.12)] bg-home-hondo px-3 pb-[calc(10px+env(safe-area-inset-bottom))] pt-2.5 transition-transform duration-300 lg:hidden",
          visible ? "translate-y-0" : "pointer-events-none translate-y-full"
        )}
      >
        <BotonHome variante="verde" href={href} target="_blank" rel="noopener" tabIndex={visible ? 0 : -1} className="min-h-[50px] shrink-0 basis-[118px] px-3 text-[14px]">
          <IconoWhatsApp />
          Asesor
        </BotonHome>
        <BotonHome href={PROGRAMA_HREF} tabIndex={visible ? 0 : -1} className="min-h-[50px] flex-1 px-3 text-[15px]">
          Quiero recibir el programa
        </BotonHome>
      </div>

      {/* compu */}
      <a
        href={href}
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
