"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { CON_SITUACION, PUERTAS, SITUACIONES, WHATSAPP } from "./datos";
import { BotonHome, IconoWhatsApp } from "./ui";

/**
 * El "pedido" del home: la situación que la persona eligió en el bloque 3 viaja en los mensajes de WhatsApp
 * al asesor ("Me identifico con: …"). Se guarda en sessionStorage, como en el demo.
 */

const PedidoContext = createContext({ situacion: null, elegir: () => {} });
const CLAVE = "ida-pedido";

export function PedidoProvider({ children }) {
  const [situacion, setSituacion] = useState(null);

  useEffect(() => {
    try {
      const guardada = JSON.parse(sessionStorage.getItem(CLAVE) || "{}").sit;
      if (SITUACIONES.some((s) => s.id === guardada)) setSituacion(guardada);
    } catch {}
  }, []);

  const elegir = (id) => {
    const nueva = situacion === id ? null : id;
    setSituacion(nueva);
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify(nueva ? { sit: nueva } : {}));
    } catch {}
  };

  return <PedidoContext.Provider value={{ situacion, elegir }}>{children}</PedidoContext.Provider>;
}

export const usePedido = () => useContext(PedidoContext);

export function linkWhatsApp(puerta, situacion) {
  const lineas = [PUERTAS[puerta] || PUERTAS.asesor];
  const sit = SITUACIONES.find((s) => s.id === situacion);
  if (sit && CON_SITUACION.includes(puerta)) lineas.push(`Me identifico con: ${sit.mensaje}`);
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lineas.join("\n"))}`;
}

/** Botón de WhatsApp. Sin JS sigue siendo un wa.me con la primera línea. */
export function BotonWhatsApp({ puerta = "asesor", variante = "verde", children, ...props }) {
  const { situacion } = usePedido();
  return (
    <BotonHome variante={variante} href={linkWhatsApp(puerta, situacion)} target="_blank" rel="noopener" {...props}>
      <IconoWhatsApp />
      {children}
    </BotonHome>
  );
}

/** El mismo link de WhatsApp, pero en medio de un texto. */
export function EnlaceWhatsApp({ puerta = "asesor", children, ...props }) {
  const { situacion } = usePedido();
  return (
    <a href={linkWhatsApp(puerta, situacion)} target="_blank" rel="noopener" {...props}>
      {children}
    </a>
  );
}
