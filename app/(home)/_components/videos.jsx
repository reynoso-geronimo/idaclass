"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";

/** Loop mudo de la portada: se carga después del load y solo sin "reducir movimiento". La foto queda debajo. */
export function VideoLoop({ src, className }) {
  const ref = useRef(null);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const empezar = () => {
      const v = ref.current;
      if (!v) return;
      v.src = src;
      v.play().catch(() => {});
    };
    if (document.readyState === "complete") empezar();
    else window.addEventListener("load", empezar, { once: true });
    return () => window.removeEventListener("load", empezar);
  }, [src]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={() => setListo(true)}
      className={cn("absolute inset-0 size-full object-cover transition-opacity duration-700", listo ? "opacity-100" : "opacity-0", className)}
    />
  );
}

/**
 * Video de Julio: sin src hasta el play (pesa 8 MB); se pausa con menos del 30 % a la vista y al terminar vuelve al póster.
 */
export function VideoJulio({ src, poster, duracion, children }) {
  const ref = useRef(null);
  const [estado, setEstado] = useState("quieto"); // quieto | sonando | pausa

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio < 0.3 && !v.paused) v.pause();
    }, { threshold: [0, 0.3] });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const reproducir = () => {
    const v = ref.current;
    if (!v) return;
    if (!v.getAttribute("src")) v.src = src;
    v.play().catch(() => {});
  };

  return (
    <>
      <video
        ref={ref}
        preload="none"
        playsInline
        poster={poster}
        controls={estado !== "quieto"}
        onPlay={() => setEstado("sonando")}
        onPause={() => setEstado((e) => (e === "quieto" ? e : "pausa"))}
        onEnded={() => {
          ref.current?.load();
          setEstado("quieto");
        }}
        aria-label="Video de Julio Anghilante, fundador de IdaClass"
        className="block size-full object-cover"
      />
      {estado === "quieto" && (
        <>
          <button
            type="button"
            onClick={reproducir}
            aria-label={`Reproducir el video de Julio, ${duracion}`}
            className="absolute left-1/2 top-[68%] z-[2] grid size-[72px] -translate-x-1/2 -translate-y-1/2 place-content-center rounded-full bg-white text-home-fondo shadow-[0_10px_30px_-8px_rgb(2_10_18/0.8)] transition hover:scale-105 [transform:translateZ(40px)]"
          >
            <Play className="ml-1 size-6 fill-current" />
            <span aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-white motion-safe:animate-ping motion-safe:[animation-iteration-count:2]" />
          </button>
          {children}
        </>
      )}
    </>
  );
}
