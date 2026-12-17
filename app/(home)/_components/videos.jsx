"use client";

import { useEffect, useRef, useState } from "react";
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
