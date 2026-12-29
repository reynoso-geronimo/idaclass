"use client";

import { createContext, useContext, useEffect, useId, useMemo, useState, useSyncExternalStore } from "react";
import { ChevronDown, Clock, Gift, MapPin } from "lucide-react";
import { fechaLarga, hoyArgentina } from "@/lib/preventa";
import { cn } from "@/lib/utils";
import { BotonHome, IconoWhatsApp } from "@/app/(home)/_components/ui";
import { COMPRA, MENSAJES, PREGUNTAS, SEDES, WHATSAPP, ZONAS, linkInscripcion, montos, pesos } from "./datos";

/**
 * El bloque de compra (va dos veces: portada y después del diploma) y su estado compartido:
 * la zona y la sede elegidas son una sola para toda la página y se guardan en sessionStorage.
 *  - "Inscribirme ahora" del bloque: con sede elegida va al checkout; sin sede, pide elegirla.
 *  - "Inscribirme ahora" de afuera (BotonIrCompra): lleva al bloque de compra más cercano.
 *  - Los WhatsApp del asesor suman la sede elegida.
 *  - hoy: la fecha con la que se armó la página. Puede ser de hace unas horas: al cargar se usa la de ahora, y se sigue
 *    mirando mientras está abierta, para no ofrecer un descuento que ya venció.
 */

const CompraContext = createContext({ hoy: "", zona: "", sede: "", elegirZona: () => {}, elegirSede: () => {} });
const CLAVE = "ida-pt-sede";
/** Vuelve a mirar la fecha cada 15 segundos y al volver a la pestaña, que mientras no se ve puede quedar en pausa. */
const seguirFecha = (mirar) => {
  const reloj = setInterval(mirar, 15000);
  document.addEventListener("visibilitychange", mirar);
  return () => {
    clearInterval(reloj);
    document.removeEventListener("visibilitychange", mirar);
  };
};

export function CompraProvider({ hoy: armada, children }) {
  const hoy = useSyncExternalStore(seguirFecha, hoyArgentina, () => armada);
  const [zona, setZona] = useState("");
  const [sede, setSede] = useState("");

  useEffect(() => {
    try {
      const guardada = SEDES.find((s) => s.id === sessionStorage.getItem(CLAVE));
      if (guardada) {
        setZona(guardada.zona);
        setSede(guardada.id);
      }
    } catch {}
  }, []);

  const guardar = (id) => {
    try {
      if (id) sessionStorage.setItem(CLAVE, id);
      else sessionStorage.removeItem(CLAVE);
    } catch {}
  };
  const elegirZona = (id) => {
    setZona(id);
    setSede("");
    guardar("");
  };
  const elegirSede = (id) => {
    setSede(id);
    guardar(id);
  };

  return <CompraContext.Provider value={{ hoy, zona, sede, elegirZona, elegirSede }}>{children}</CompraContext.Provider>;
}

export const useCompra = () => useContext(CompraContext);

/** La respuesta de la pregunta frecuente `n`. Las que hablan de precios dependen de la fecha. */
export function Respuesta({ n }) {
  const { hoy } = useCompra();
  const { r } = PREGUNTAS[n];
  return typeof r === "function" ? r(hoy) : r;
}
const nombreSede = (s) => `${s.gimnasio} · ${s.lugar}`;

export function linkAsesor(sedeId) {
  const s = SEDES.find((x) => x.id === sedeId);
  const lineas = [MENSAJES.asesor];
  if (s) lineas.push(`Sede: ${nombreSede(s)}`);
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lineas.join("\n"))}`;
}

/** "Hablar con un asesor": WhatsApp con la sede elegida. Sin JS sigue siendo un wa.me con la primera línea. */
export function BotonAsesor({ variante = "verde", children = "Hablar con un asesor", ...props }) {
  const { sede } = useCompra();
  return (
    <BotonHome variante={variante} href={linkAsesor(sede)} target="_blank" rel="noopener" {...props}>
      <IconoWhatsApp />
      {children}
    </BotonHome>
  );
}

/** "Inscribirme ahora" fuera del bloque de compra: lleva al bloque más cercano, que destella, y enfoca la zona. */
export function BotonIrCompra({ children = "Inscribirme ahora", ...props }) {
  const ir = (e) => {
    const bloques = [...document.querySelectorAll("[data-compra]")];
    if (!bloques.length) return;
    e.preventDefault();
    const medio = window.innerHeight / 2;
    const cerca = bloques
      .map((b) => {
        const r = b.getBoundingClientRect();
        return [b, Math.abs(r.top + r.height / 2 - medio)];
      })
      .sort((a, b) => a[1] - b[1])[0][0];
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cerca.scrollIntoView({ block: "center", behavior: quieto ? "auto" : "smooth" });
    cerca.dataset.destella = "";
    setTimeout(() => delete cerca.dataset.destella, 1600);
    setTimeout(() => cerca.querySelector("select")?.focus({ preventScroll: true }), quieto ? 0 : 500);
  };
  return (
    <BotonHome href="#comprar" onClick={ir} {...props}>
      {children}
    </BotonHome>
  );
}

const campo =
  "h-[52px] w-full appearance-none rounded-xl border border-[rgb(11_34_51/0.18)] bg-white pl-4 pr-11 text-[15px] font-medium text-home-fondo outline-none transition focus-visible:border-home-celeste focus-visible:ring-2 focus-visible:ring-home-celeste/40 disabled:bg-home-luz disabled:text-home-tinta/70";

function Selector({ id, value, onChange, disabled, invalido, children }) {
  return (
    <div className="relative">
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} aria-invalid={invalido || undefined} className={cn(campo, invalido && "border-[#E8590C] ring-2 ring-[#E8590C]/30")}>
        {children}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 size-5 -translate-y-1/2 text-home-fondo" />
    </div>
  );
}

/** El bloque de compra. `n` = 1 en la portada (id="comprar"), 2 después del diploma. */
export default function BloqueCompra({ n = 1, className }) {
  const { hoy, zona, sede, elegirZona, elegirSede } = useCompra();
  const [falta, setFalta] = useState(false);
  const { enCuotas, unPago } = montos(hoy).transferencia;
  const conTarjeta = montos(hoy).tarjeta.enCuotas;
  const uid = useId();
  const sedesZona = useMemo(() => SEDES.filter((s) => s.zona === zona), [zona]);
  const elegida = SEDES.find((s) => s.id === sede);
  const sinSedes = zona && sedesZona.length === 0;

  useEffect(() => {
    if (sede) setFalta(false);
  }, [sede]);

  const inscribirme = (e) => {
    if (elegida) return; // el href ya es el checkout con la sede
    e.preventDefault();
    setFalta(true);
    document.getElementById(`${uid}-${zona && !sinSedes ? "sede" : "zona"}`)?.focus();
  };

  return (
    <div
      id={n === 1 ? "comprar" : undefined}
      data-compra={n}
      className={cn(
        "relative scroll-mt-24 rounded-[20px] border border-[rgb(11_34_51/0.1)] bg-white p-5 text-home-fondo shadow-[0_2px_4px_rgb(2_10_18/0.2),0_32px_64px_-24px_rgb(2_10_18/0.6)] transition-shadow duration-500 lg:rounded-3xl lg:p-7",
        "data-[destella]:shadow-[0_0_0_3px_rgb(31_179_229/0.85),0_32px_64px_-24px_rgb(2_10_18/0.6)]",
        className
      )}
    >
      <p className="inline-flex rounded-full bg-home-fondo px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.06em] text-home-blanco">{COMPRA.etiqueta}</p>

      <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[14px] font-medium text-home-tinta">
        <span>
          Precio de lista <s>{pesos(COMPRA.lista)}</s>
        </span>
        <span className="rounded-full bg-[#F76707] px-2.5 py-1 text-[13px] font-bold leading-none text-white shadow-[0_6px_14px_-6px_rgb(247_103_7/0.8)]">{COMPRA.descuento}</span>
      </p>
      <p className="mt-2 text-[length:clamp(30px,7.6vw,40px)] font-bold leading-[1.05] tracking-[-0.03em] tabular-nums lg:text-[42px]">
        {COMPRA.cuotas} cuotas de {pesos(enCuotas.valor)}
      </p>
      <p className="mt-1.5 text-[17px] font-medium text-home-tinta">
        u <b className="font-bold text-home-fondo">{pesos(unPago.monto)}</b> en un pago{conTarjeta.recargo && ", por transferencia"}
      </p>

      {enCuotas.descuento && (
        <div className="mt-4 grid grid-cols-[24px_minmax(0,1fr)] gap-3 rounded-xl border border-[rgb(31_179_229/0.45)] bg-[#EAF7FD] px-4 py-3.5 text-[14px] font-medium leading-[1.5]">
          <Gift aria-hidden="true" className="mt-0.5 size-6 text-home-celeste-hondo" />
          <p>
            <b className="block text-[18px] leading-[1.3]">Hoy pagás {pesos(enCuotas.monto)}</b>
            {enCuotas.descuento.porciento}% menos en tu primera cuota si te inscribís hasta el {fechaLarga(enCuotas.descuento.hasta)}. Después,{" "}
            {COMPRA.cuotas - 1} cuotas de {pesos(enCuotas.valor)}.
          </p>
        </div>
      )}
      {conTarjeta.recargo && (
        <details className="mt-3 text-[14px] font-medium leading-[1.5] text-home-tinta">
          <summary className="w-fit cursor-pointer py-1 font-bold text-home-celeste-hondo underline underline-offset-[3px]">Ver valor con tarjeta</summary>
          <p className="mt-1">
            {conTarjeta.descuento
              ? `Primera cuota de ${pesos(conTarjeta.monto)} y ${COMPRA.cuotas - 1} de ${pesos(conTarjeta.valor)}.`
              : `${COMPRA.cuotas} cuotas de ${pesos(conTarjeta.valor)}.`}{" "}
            Total {pesos(conTarjeta.total)}, incluye {conTarjeta.recargo}% de recargo.
          </p>
        </details>
      )}

      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-[rgb(11_34_51/0.1)] py-4 text-[14px] font-medium">
        <li>
          <span className="block text-[12px] text-home-tinta">Inicio</span>
          <span className="font-bold">{COMPRA.inicio}</span>
        </li>
        <li className="self-center justify-self-start rounded-full border border-home-celeste-hondo px-3 py-1 text-[12px] font-bold text-home-celeste-hondo">{COMPRA.cupos}</li>
        <li>
          <span className="block text-[12px] text-home-tinta">Modalidad</span>
          <span className="font-bold">{COMPRA.modalidad}</span>
        </li>
        <li>
          <span className="block text-[12px] text-home-tinta">Certificado</span>
          <span className="font-bold">{COMPRA.certificado}</span>
        </li>
      </ul>

      <fieldset className="mt-5 grid gap-2.5">
        <legend className="mb-2 text-[15px] font-bold">Elegí tu sede</legend>
        <label htmlFor={`${uid}-zona`} className="sr-only">
          Zona
        </label>
        <Selector id={`${uid}-zona`} value={zona} onChange={elegirZona} invalido={falta && !zona}>
          <option value="">Zona: seleccioná una opción</option>
          {ZONAS.map((z) => (
            <option key={z.id} value={z.id}>
              {z.nombre}
            </option>
          ))}
        </Selector>
        <label htmlFor={`${uid}-sede`} className="sr-only">
          Sede
        </label>
        <Selector id={`${uid}-sede`} value={sede} onChange={elegirSede} disabled={!zona || sinSedes} invalido={falta && !!zona && !sinSedes && !sede}>
          <option value="">{!zona ? "Sede: primero elegí la zona" : sinSedes ? "Sin sedes confirmadas en esta zona" : "Sede: seleccioná una opción"}</option>
          {sedesZona.map((s) => (
            <option key={s.id} value={s.id}>
              {nombreSede(s)}
            </option>
          ))}
        </Selector>

        {sinSedes && (
          <p className="text-[14px] font-medium leading-[1.5] text-home-tinta">Todavía no hay sedes confirmadas en esta zona. Consultá con un asesor por la sede más cercana.</p>
        )}
        {elegida && (
          <div className="grid gap-1.5 rounded-xl bg-home-luz px-4 py-3 text-[14px] font-medium leading-[1.45] text-home-fondo">
            <p className="grid grid-cols-[18px_minmax(0,1fr)] gap-x-2">
              <MapPin aria-hidden="true" className="mt-0.5 size-[18px] text-home-celeste-hondo" />
              <span>
                {elegida.direccion || "Dirección a confirmar"}
                {elegida.mapa && (
                  <>
                    {" · "}
                    <a href={elegida.mapa} target="_blank" rel="noopener" className="font-bold text-home-celeste-hondo underline underline-offset-[3px]">
                      Ver mapa
                    </a>
                  </>
                )}
              </span>
            </p>
            <p className="grid grid-cols-[18px_minmax(0,1fr)] gap-x-2">
              <Clock aria-hidden="true" className="mt-0.5 size-[18px] text-home-celeste-hondo" />
              <span>
                {elegida.horario || "Horario a confirmar"} · Inicio: {elegida.inicio}
              </span>
            </p>
          </div>
        )}
        <p role="alert" className={cn("text-[14px] font-bold text-[#D9480F]", !falta && "hidden")}>
          Elegí tu zona y tu sede para inscribirte.
        </p>
      </fieldset>

      <div data-compra-botones={n} className="mt-5 grid gap-2.5">
        <BotonHome href={elegida ? linkInscripcion(elegida) : "#comprar"} onClick={inscribirme} brillo={n === 1} className="w-full">
          Inscribirme ahora
        </BotonHome>
        <BotonAsesor className="w-full" />
      </div>
      <p className="mt-3 text-center text-[13px] font-medium text-home-tinta">En el paso siguiente elegís transferencia o tarjeta.</p>

      <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[12px] font-medium text-home-tinta">
        {COMPRA.garantias.map((g) => (
          <li key={g} className="flex items-center gap-1.5 before:size-1 before:rounded-full before:bg-home-celeste-hondo before:content-['']">
            {g}
          </li>
        ))}
      </ul>
    </div>
  );
}
