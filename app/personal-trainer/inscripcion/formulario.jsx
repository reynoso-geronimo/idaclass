"use client";

import { useEffect, useId, useMemo, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { SEDES, ZONAS } from "../_components/datos";
import { Selector, nombreSede, useBeneficio } from "../_components/compra";
import { MEDIOS, PLANES, PRECIOS, calcular, pesos } from "../_components/precios";
import { crearInscripcion } from "./actions";

const caja = "rounded-[20px] border border-[rgb(11_34_51/0.1)] bg-white p-5 text-home-fondo shadow-[0_1px_2px_rgb(11_34_51/0.07),0_24px_48px_-24px_rgb(14_74_99/0.38)] lg:p-7";
const entrada =
  "h-[52px] w-full rounded-xl border border-[rgb(11_34_51/0.18)] bg-white px-4 text-[16px] font-medium text-home-fondo outline-none transition placeholder:text-home-tinta/60 focus-visible:border-home-celeste focus-visible:ring-2 focus-visible:ring-home-celeste/40 aria-[invalid=true]:border-[#E8590C] aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-[#E8590C]/30";

function Campo({ nombre, etiqueta, error, ...props }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[14px] font-bold">
        {etiqueta}
      </label>
      <input id={id} name={nombre} aria-invalid={error ? "true" : undefined} aria-describedby={error ? `${id}-e` : undefined} className={entrada} {...props} />
      {error && (
        <p id={`${id}-e`} className="mt-1.5 text-[13px] font-bold text-[#D9480F]">
          {error}
        </p>
      )}
    </div>
  );
}

/** Dos opciones lado a lado (medio de pago, plan). */
function Opciones({ etiqueta, valor, onChange, opciones }) {
  return (
    <div role="group" aria-label={etiqueta} className="grid grid-cols-2 gap-1 rounded-xl bg-home-luz p-1">
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          aria-pressed={valor === o.valor}
          onClick={() => onChange(o.valor)}
          className={cn(
            "min-h-12 rounded-lg px-2 text-[14px] font-bold leading-[1.2] text-home-tinta outline-none transition focus-visible:ring-2 focus-visible:ring-home-celeste",
            valor === o.valor && "bg-white text-home-fondo shadow-[0_1px_2px_rgb(11_34_51/0.12),0_6px_14px_-8px_rgb(14_74_99/0.5)]"
          )}
        >
          {o.texto}
          {o.nota && <span className="block text-[12px] font-bold text-[#2B8A3E]">{o.nota}</span>}
        </button>
      ))}
    </div>
  );
}

const Renglon = ({ children, monto, className }) => (
  <div className={cn("flex justify-between gap-3 py-3 text-[15px] font-medium", className)}>
    <span>{children}</span>
    <b className="whitespace-nowrap font-bold tabular-nums">{monto}</b>
  </div>
);

// Identificador de un envío del formulario (UUID). randomUUID no existe en páginas sin https: ahí se arma a mano.
const nuevoEnvio = () =>
  crypto.randomUUID?.() ?? "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));

export default function Formulario({ sedeInicial, beneficioInicial = true }) {
  const uid = useId();
  const inicial = SEDES.find((s) => s.id === sedeInicial);
  const [zona, setZona] = useState(inicial?.zona || "");
  const [sede, setSede] = useState(inicial?.id || "");
  const [medio, setMedio] = useState("transferencia");
  const [plan, setPlan] = useState("cuotas");
  const [campos, setCampos] = useState({});
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, iniciar] = useTransition();
  // Hasta que la página no está lista para enviar por JavaScript, el botón queda deshabilitado: un envío nativo
  // del formulario mandaría nombre, email, teléfono y DNI en la URL.
  const [listo, setListo] = useState(false);
  // Identifica este envío. Se repite en cada reintento (respuesta perdida, error, cambio de medio de pago) para
  // que el servidor encuentre la misma inscripción y no cree otra; se renueva recién cuando el envío salió bien.
  const [envio, setEnvio] = useState("");
  useEffect(() => {
    setEnvio(nuevoEnvio());
    setListo(true);
  }, []);
  // El beneficio depende de la hora. La página llega con lo que valía en el servidor (beneficioInicial) y la
  // pantalla lo apaga sola cuando vence, pero la que manda es la hora del servidor: si al enviar no coinciden,
  // el servidor devuelve su hora y se corrige con `desfase`.
  const [desfase, setDesfase] = useState(0);
  const conBeneficio = useBeneficio(desfase, beneficioInicial);

  const sedesZona = useMemo(() => SEDES.filter((s) => s.zona === zona), [zona]);
  const elegida = SEDES.find((s) => s.id === sede);
  const c = calcular({ medio, plan, ahora: conBeneficio ? 0 : PRECIOS.beneficio.fin });

  const enviar = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    setError("");
    setAviso("");
    setCampos({});
    iniciar(async () => {
      let r;
      try {
        r = await crearInscripcion({ ...f, sede, medio, plan, hoyMostrado: c.hoy, envio });
      } catch {
        r = { ok: false, error: "No pudimos procesar la inscripción. Probá de nuevo en unos minutos." };
      }
      if (r.ok) {
        // Este envío terminó: si la persona vuelve atrás y se inscribe otra vez, es una inscripción nueva.
        setEnvio(nuevoEnvio());
        window.location.assign(r.ir);
        return;
      }
      if (r.cambio) {
        // El monto que se veía ya no vale: se actualiza con la hora del servidor y la persona confirma de nuevo.
        setDesfase(r.cambio.ahora - Date.now());
        setAviso("Actualizamos los montos: revisá cuánto pagás hoy y volvé a confirmar.");
        return;
      }
      setCampos(r.campos || {});
      setError(r.error || "Revisá los datos marcados.");
    });
  };

  return (
    <form method="post" onSubmit={enviar} noValidate className="mx-auto grid max-w-[1040px] gap-6 lg:grid-cols-2 lg:items-start lg:gap-8">
      <div className={caja}>
        <h1 className="text-[24px] font-bold leading-[1.2] lg:text-[28px]">Tu inscripción</h1>
        <p className="mt-1.5 text-[15px] font-medium text-home-tinta">No hace falta crear una cuenta. Usamos estos datos para confirmarte el cupo y darte acceso al campus.</p>

        <fieldset className="mt-6 grid gap-2.5">
          <legend className="mb-2 text-[14px] font-bold">Sede</legend>
          <label htmlFor={`${uid}-zona`} className="sr-only">
            Zona
          </label>
          <Selector
            id={`${uid}-zona`}
            value={zona}
            onChange={(z) => {
              setZona(z);
              setSede("");
            }}
            invalido={!!campos.sede && !zona}
          >
            <option value="">Elegí tu zona</option>
            {ZONAS.map((z) => (
              <option key={z.id} value={z.id}>
                {z.nombre}
              </option>
            ))}
          </Selector>
          <label htmlFor={`${uid}-sede`} className="sr-only">
            Sede
          </label>
          <Selector id={`${uid}-sede`} value={sede} onChange={setSede} disabled={!sedesZona.length} invalido={!!campos.sede && !sede}>
            <option value="">{!zona ? "Primero elegí la zona" : sedesZona.length ? "Elegí tu sede" : "Sin sedes confirmadas en esta zona"}</option>
            {sedesZona.map((s) => (
              <option key={s.id} value={s.id}>
                {nombreSede(s)}
              </option>
            ))}
          </Selector>
          {campos.sede && <p className="text-[13px] font-bold text-[#D9480F]">{campos.sede}</p>}
        </fieldset>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Campo nombre="nombre" etiqueta="Nombre" autoComplete="given-name" error={campos.nombre} />
          <Campo nombre="apellido" etiqueta="Apellido" autoComplete="family-name" error={campos.apellido} />
          <div className="sm:col-span-2">
            <Campo nombre="email" etiqueta="Email" type="email" inputMode="email" autoComplete="email" error={campos.email} />
          </div>
          <Campo nombre="telefono" etiqueta="WhatsApp" type="tel" inputMode="tel" autoComplete="tel" placeholder="11 2345 6789" error={campos.telefono} />
          <Campo nombre="dni" etiqueta="DNI" inputMode="numeric" placeholder="Solo números" error={campos.dni} />
        </div>
        {/* Campo trampa para bots: fuera de la vista y del teclado. */}
        <div aria-hidden="true" className="absolute left-[-9999px] h-0 overflow-hidden">
          <label>
            Empresa
            <input name="empresa" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
      </div>

      <div className={caja}>
        <h2 className="text-[19px] font-bold leading-[1.3]">Formación Personal Trainer &amp; Instructor de Musculación</h2>
        <p className="mt-0.5 text-[14px] font-medium text-home-tinta">{elegida ? `Sede ${nombreSede(elegida)}` : "Elegí tu sede"} · Inicio abril 2027</p>

        <div className="mt-4 grid gap-2">
          <Opciones
            etiqueta="Medio de pago"
            valor={medio}
            onChange={setMedio}
            opciones={[
              { valor: "transferencia", texto: MEDIOS.transferencia, nota: "Mejor precio" },
              { valor: "tarjeta", texto: MEDIOS.tarjeta },
            ]}
          />
          <Opciones
            etiqueta="Plan"
            valor={plan}
            onChange={setPlan}
            opciones={[
              { valor: "cuotas", texto: PLANES.cuotas },
              { valor: "unico", texto: PLANES.unico },
            ]}
          />
        </div>

        <div className="mt-4 border-t border-[rgb(11_34_51/0.1)]">
          <Renglon monto={pesos(c.completo)}>
            {PRECIOS.cuotas} cuotas de {pesos(c.cuota)}
          </Renglon>
          {c.beneficio > 0 && (
            <Renglon monto={`−${pesos(c.beneficio)}`} className="text-[#2B8A3E]">
              Beneficio 1.ª cuota
            </Renglon>
          )}
          <Renglon monto={pesos(c.total)} className="border-t border-[rgb(11_34_51/0.1)] font-bold">
            Total del curso
          </Renglon>
        </div>

        <div className="mt-2 rounded-xl bg-home-luz px-[18px] py-4">
          <div className="flex items-baseline justify-between gap-3 text-[17px] font-bold">
            <span>Hoy pagás</span>
            <b className="text-[26px] font-bold tabular-nums">{pesos(c.hoy)}</b>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-[14px] font-medium text-home-tinta">
            <span>Después</span>
            <span className="text-right">{c.restantes ? `${c.restantes} cuotas de ${pesos(c.cuota)} (abr a sep)` : "No pagás nada más"}</span>
          </div>
        </div>

        <p role="alert" className={cn("mt-4 text-[14px] font-bold text-[#D9480F]", !error && "hidden")}>
          {error}
        </p>
        <p role="status" className={cn("mt-4 rounded-xl border border-[#F08C00] bg-[#FFF4E6] px-4 py-3 text-[14px] font-bold text-[#A34E00]", !aviso && "hidden")}>
          {aviso}
        </p>
        <button
          type="submit"
          disabled={enviando || !listo}
          className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-home-celeste px-4 text-[16px] font-bold text-home-fondo shadow-[0_10px_24px_-10px_rgb(31_179_229/0.9)] outline-none transition hover:brightness-105 focus-visible:ring-2 focus-visible:ring-home-fondo focus-visible:ring-offset-2 disabled:opacity-70"
        >
          {enviando && <Loader2 aria-hidden="true" className="size-5 animate-spin" />}
          {enviando ? "Procesando…" : medio === "tarjeta" ? `Pagar ${pesos(c.hoy)}` : `Continuar: transferir ${pesos(c.hoy)}`}
        </button>
        <p className="mt-3 text-[13px] font-medium text-home-tinta">
          {medio === "tarjeta"
            ? `Con tarjeta: incluye ${Math.round(PRECIOS.recargoTarjeta * 100)}% de recargo. Pagás en Nave; el costo financiero depende de tu tarjeta.`
            : "Por transferencia: sin recargo. En el próximo paso te mostramos los datos de la cuenta y subís el comprobante."}
        </p>
      </div>
    </form>
  );
}
