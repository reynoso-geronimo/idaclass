"use client";

import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { isValidPhoneNumber } from "react-phone-number-input";
import { PhoneInput } from "@/components/ui/phone-input";
import { googleCalendarUrl } from "@/components/landing-evento/lib/calendar";
import { cn } from "@/lib/utils";
import { EVENTO, FECHA, INSTAGRAM } from "./datos";

/**
 * Tarjeta "Reservá tu lugar gratis" de la portada (todos los botones de la página llevan acá, a #registro).
 * Operaciones pidió que el formulario sea el mismo que el de las landings de eventos anteriores
 * (components/landing-evento/sections/register-form.jsx): nombre, apellido, email y WhatsApp, en ese orden, en lugar de los
 * campos del diseño (nombre y apellido juntos, país, ciudad y perfil). Guarda igual que ellas: /api/registro-evento recibe
 * { nombre, apellido, email, telefono } y lo guarda en la tabla registros_evento.
 */

const ENDPOINT = "/api/registro-evento";
const FUENTE = "stream-lanzamiento-2027"; // para los eventos de GTM (dataLayer)

const esquema = z.object({
  nombre: z.string().trim().min(2, "Ingresá al menos 2 caracteres"),
  apellido: z.string().trim().min(2, "Ingresá al menos 2 caracteres"),
  email: z.string().trim().email("Ingresá un email válido"),
  // El PhoneInput guarda el número en E.164 (+549…); se valida para que el WhatsApp con el link llegue.
  telefono: z
    .string()
    .min(1, "Ingresá tu número de WhatsApp")
    .refine((v) => isValidPhoneNumber(v), "Ingresá un número de WhatsApp válido"),
});
const CAMPOS = ["nombre", "apellido", "email", "telefono"];
// Cada input lleva de id el nombre de su campo, como en components/landing-evento: en las páginas de /eventos, GTM lee
// #nombre, #apellido, #email y el input type="tel" del formulario cuando llega form_submit_success, y manda el contacto
// a Kommo (vía n8n). Con otros ids, el contacto llega a Kommo sin nombre ni email.

const input =
  "h-11 w-full min-w-0 rounded-[10px] border bg-white px-3 text-[15px] font-normal text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-1";

function empujarEvento(evento) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: evento, source: FUENTE });
}

function Campo({ campo, etiqueta, error, children }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={campo} className="text-[13px] font-semibold text-slate-700">
        {etiqueta}
      </label>
      {children}
      {error && (
        <p id={`${campo}-error`} className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function Confirmacion() {
  const titulo = useRef(null);
  // Al reemplazarse el formulario, el foco pasa al título para que los lectores de pantalla anuncien la confirmación.
  useEffect(() => {
    titulo.current?.focus();
  }, []);
  const calendario = googleCalendarUrl({ title: EVENTO.titulo, start: EVENTO.inicio, end: EVENTO.fin, details: EVENTO.detalle });

  return (
    <div className="flex flex-col gap-3.5 py-5 text-center">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-green-100 text-green-700">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </div>
      <h2 ref={titulo} tabIndex={-1} className="text-[26px] font-bold leading-tight text-stream-fondo focus:outline-none">
        ¡Tu lugar está reservado!
      </h2>
      <p className="text-[15px] leading-[1.55] text-slate-600">
        Te esperamos {FECHA.confirmacion}. El link te llega por WhatsApp y email. Agendalo ahora para no perdértelo.
      </p>
      <a
        href={calendario}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block rounded-xl bg-stream-fondo px-5 py-3.5 font-bold text-white transition-colors hover:bg-stream-cierre"
      >
        Agregar a mi calendario
      </a>
      <a href={INSTAGRAM.href} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-sky-700 hover:text-sky-900">
        Seguir a {INSTAGRAM.usuario} →
      </a>
    </div>
  );
}

export default function Registro() {
  const [datos, setDatos] = useState({ nombre: "", apellido: "", email: "", telefono: "" });
  const [errores, setErrores] = useState({});
  const [estado, setEstado] = useState("listo"); // listo | enviando | enviado
  const [errorEnvio, setErrorEnvio] = useState("");

  const cambiar = (campo, valor) => {
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: "" }));
    setErrorEnvio("");
  };

  const props = (campo) => ({
    id: campo,
    name: campo,
    "aria-invalid": errores[campo] ? true : undefined,
    "aria-describedby": errores[campo] ? `${campo}-error` : undefined,
  });

  const enviar = async (e) => {
    e.preventDefault();
    setErrorEnvio("");

    const r = esquema.safeParse(datos);
    if (!r.success) {
      const nuevos = {};
      for (const issue of r.error.issues) nuevos[issue.path[0]] ??= issue.message;
      setErrores(nuevos);
      document.getElementById(CAMPOS.find((c) => nuevos[c]))?.focus();
      return;
    }

    empujarEvento("form_submit_attempt");
    setEstado("enviando");
    const fallar = (mensaje, detalle) => {
      console.error("No se pudo guardar el registro al stream:", detalle);
      setErrorEnvio(mensaje);
      setEstado("listo");
    };

    let res;
    try {
      res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(r.data),
      });
    } catch (err) {
      return fallar("No pudimos conectarnos. Revisá tu conexión y probá de nuevo.", err);
    }
    if (!res.ok) return fallar("No pudimos reservar tu lugar. Probá de nuevo en un momento.", `HTTP ${res.status}`);

    empujarEvento("form_submit_success");
    setEstado("enviado");
  };

  return (
    <div
      id="registro"
      className="w-full min-w-0 max-w-[420px] flex-[0_1_400px] rounded-2xl bg-white/[0.97] p-6 text-slate-900 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:p-7"
    >
      {estado === "enviado" ? (
        <Confirmacion />
      ) : (
        <form onSubmit={enviar} noValidate className="flex flex-col gap-2.5">
          <div>
            <h2 className="mb-1 text-[21px] font-bold leading-[1.15] text-stream-fondo">Reservá tu lugar gratis</h2>
            <p className="text-sm leading-normal text-slate-600">
              <strong className="text-stream-fondo">{FECHA.formulario}</strong> Te enviamos el link y un recordatorio antes de empezar.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Campo campo="nombre" etiqueta="Nombre" error={errores.nombre}>
              <input
                {...props("nombre")}
                type="text"
                autoComplete="given-name"
                maxLength={100}
                placeholder="Tu nombre"
                value={datos.nombre}
                onChange={(e) => cambiar("nombre", e.target.value)}
                className={cn(input, errores.nombre ? "border-red-600" : "border-slate-300")}
              />
            </Campo>
            <Campo campo="apellido" etiqueta="Apellido" error={errores.apellido}>
              <input
                {...props("apellido")}
                type="text"
                autoComplete="family-name"
                maxLength={100}
                placeholder="Tu apellido"
                value={datos.apellido}
                onChange={(e) => cambiar("apellido", e.target.value)}
                className={cn(input, errores.apellido ? "border-red-600" : "border-slate-300")}
              />
            </Campo>
          </div>

          <Campo campo="email" etiqueta="Email" error={errores.email}>
            <input
              {...props("email")}
              type="email"
              autoComplete="email"
              inputMode="email"
              maxLength={190}
              placeholder="tu@email.com"
              value={datos.email}
              onChange={(e) => cambiar("email", e.target.value)}
              className={cn(input, errores.email ? "border-red-600" : "border-slate-300")}
            />
          </Campo>

          <Campo campo="telefono" etiqueta="WhatsApp" error={errores.telefono}>
            <PhoneInput
              {...props("telefono")}
              defaultCountry="AR"
              autoComplete="tel"
              placeholder="11 2345 6789"
              value={datos.telefono}
              onChange={(v) => cambiar("telefono", v)}
              // Lleva el input y el selector de país del PhoneInput (shadcn) al estilo de los demás campos.
              className={cn(
                "[&_button]:h-11 [&_button]:rounded-s-[10px] [&_button]:bg-white [&_input]:h-11 [&_input]:rounded-e-[10px] [&_input]:bg-white [&_input]:text-[15px] [&_input]:text-slate-900 [&_input]:placeholder:text-slate-400",
                errores.telefono ? "[&_button]:border-red-600 [&_input]:border-red-600" : "[&_button]:border-slate-300 [&_input]:border-slate-300"
              )}
            />
          </Campo>

          {errorEnvio && (
            <p role="alert" className="rounded-[10px] border border-red-200 bg-red-50 px-3 py-2.5 text-[13px] font-medium text-red-700">
              {errorEnvio}
            </p>
          )}

          <button
            type="submit"
            disabled={estado === "enviando"}
            aria-busy={estado === "enviando" || undefined}
            className="mt-1 h-12 rounded-xl bg-stream-fondo text-[17px] font-bold text-white transition-colors hover:bg-stream-cierre focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70"
          >
            {estado === "enviando" ? "Reservando tu lugar…" : "Quiero mi lugar →"}
          </button>
          <p className="text-center text-xs leading-normal text-slate-600">100% gratis · Tus datos solo se usan para enviarte el acceso.</p>
        </form>
      )}
    </div>
  );
}
