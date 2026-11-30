"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { CON_SITUACION, LISTA_2027, PUERTAS, SITUACIONES, WHATSAPP } from "./datos";
import { BotonHome, IconoWhatsApp } from "./ui";

/**
 * El "pedido" del home: la situación que la persona eligió en el bloque 3 viaja en los mensajes de WhatsApp
 * al asesor ("Me identifico con: …"). Se guarda en sessionStorage, como en el demo.
 * También resuelve si la lista 2027 ya abrió, para los textos que cambian con la fecha.
 */

const PedidoContext = createContext({ situacion: null, elegir: () => {}, listaAbierta: false });
const CLAVE = "ida-pedido";

export function PedidoProvider({ children }) {
  const [situacion, setSituacion] = useState(null);
  const [listaAbierta, setListaAbierta] = useState(false);

  useEffect(() => {
    try {
      const guardada = JSON.parse(sessionStorage.getItem(CLAVE) || "{}").sit;
      if (SITUACIONES.some((s) => s.id === guardada)) setSituacion(guardada);
    } catch {}
    setListaAbierta(Date.now() >= new Date(LISTA_2027.apertura).getTime());
  }, []);

  const elegir = (id) => {
    const nueva = situacion === id ? null : id;
    setSituacion(nueva);
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify(nueva ? { sit: nueva } : {}));
    } catch {}
  };

  return <PedidoContext.Provider value={{ situacion, elegir, listaAbierta }}>{children}</PedidoContext.Provider>;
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
  const { situacion, listaAbierta } = usePedido();
  const p = puerta === "lista" ? (listaAbierta ? "listaDesde" : "listaAntes") : puerta;
  return (
    <BotonHome variante={variante} href={linkWhatsApp(p, situacion)} target="_blank" rel="noopener" {...props}>
      <IconoWhatsApp />
      {puerta === "lista" && !children ? (listaAbierta ? LISTA_2027.desde.boton : LISTA_2027.antes.boton) : children}
    </BotonHome>
  );
}

/** Texto que cambia el 15/12 cuando abre la lista 2027 (puerta / faq). */
export function TextoLista({ campo }) {
  const { listaAbierta } = usePedido();
  return (listaAbierta ? LISTA_2027.desde : LISTA_2027.antes)[campo];
}
