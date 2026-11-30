"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "react-intersection-observer";
import { cn } from "@/lib/utils";

/**
 * Lo que se mueve en el home (todo queda quieto con "reducir movimiento"):
 *  - Revelar: entra desde abajo al aparecer en pantalla, con demora opcional.
 *  - Inclina: la tarjeta se inclina siguiendo el mouse (vidrio 3D del demo), solo con mouse.
 *  - Flota: sube y baja despacio, solo mientras está en pantalla.
 */

export function Revelar({ as: Tag = "div", demora = 0, className, children, ...props }) {
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: "0px 0px -8% 0px" });
  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${demora}s` }}
      className={cn(
        "transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none",
        inView ? "translate-y-0 opacity-100" : "translate-y-[18px] opacity-0",
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function Inclina({ className, children }) {
  const ref = useRef(null);
  const [activo, setActivo] = useState(false);

  useEffect(() => {
    const fino = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setActivo(fino && !quieto);
  }, []);

  const mover = (e) => {
    const el = ref.current;
    if (!activo || !el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${(x * 8).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg) translateY(-4px)`;
    el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  };
  const salir = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  return (
    <div
      ref={ref}
      onPointerMove={mover}
      onPointerLeave={salir}
      className={cn(
        "group/inclina relative transition-transform duration-300 ease-out [transform-style:preserve-3d]",
        // brillo que acompaña al mouse
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:opacity-0 after:transition-opacity after:duration-300 after:content-[''] after:bg-[radial-gradient(360px_circle_at_var(--mx,50%)_var(--my,50%),rgb(255_255_255/0.14),transparent_60%)] hover:after:opacity-100",
        className
      )}
    >
      {children}
    </div>
  );
}

export function Flota({ className, children }) {
  const { ref, inView } = useInView();
  return (
    <div
      ref={ref}
      className={cn(
        "motion-safe:animate-home-flota hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]",
        !inView && "[animation-play-state:paused]",
        className
      )}
    >
      {children}
    </div>
  );
}
