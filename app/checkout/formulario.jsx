"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { claseBoton } from "@/app/(home)/_components/ui";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { MEDIOS, fechaLarga } from "@/lib/preventa";
import { cn } from "@/lib/utils";
import { iniciarCompra } from "./actions";
import { guardarComprador, guardarTransferencia, leerComprador, olvidarComprador } from "./comprador";
import { esquemaCompra, esquemaInvitado } from "./esquema";
import { tarjeta } from "./marco";

const CAMPOS = [
  { name: "nombre", label: "Nombre", autoComplete: "given-name" },
  { name: "apellido", label: "Apellido", autoComplete: "family-name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email", ancho: true },
  { name: "telefono", label: "WhatsApp", type: "tel", autoComplete: "tel", placeholder: "11 5555 5555" },
  { name: "dni", label: "DNI o documento de tu país", inputMode: "numeric" },
];
const VACIO = Object.fromEntries(CAMPOS.map(({ name }) => [name, ""]));
const AVISO = { position: "top-center" }; // abajo taparía la barra de pagar del celu
const DETALLE_MEDIO = {
  transferencia: { titulo: "Transferencia", detalle: "Desde tu banco o billetera" },
  tarjeta: { titulo: "Tarjeta", detalle: "Pago seguro con Nave" },
};

const pesos = monto => `$\u00a0${monto.toLocaleString("es-AR")}`; // el espacio no deja cortar el renglón ahí
const cuotasDe = (cantidad, monto) => `${cantidad} ${cantidad === 1 ? "cuota" : "cuotas"} de ${pesos(monto)}`;

const Titulo = props => <h2 className="text-lg font-bold leading-[1.2] tracking-[-0.02em] text-home-fondo" {...props} />;

// scroll-mb: al ir a un campo con error o con el teclado, la barra de pagar del celu no lo tapa.
const Campo = ({ control, name, label, ancho, ...input }) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem className={cn("space-y-1.5", ancho && "lg:col-span-2")}>
        <FormLabel className="text-[14.5px] font-bold text-home-fondo">{label}</FormLabel>
        <FormControl>
          <Input
            className="h-[52px] scroll-mb-28 rounded-xl border-[rgb(11_34_51/0.42)] bg-white px-3.5 text-[16px] text-home-fondo placeholder:text-[#6A7E8E] focus-visible:ring-home-celeste-hondo aria-[invalid=true]:border-[#B93A06]"
            {...input}
            {...field}
          />
        </FormControl>
        <FormMessage className="font-bold text-[#B93A06]" />
      </FormItem>
    )}
  />
);

/** Un medio o una forma de pago. El radio de verdad es invisible y cubre toda la tarjeta. */
const Opcion = ({ titulo, monto, detalle, ...radio }) => (
  <label className="relative block cursor-pointer">
    <input type="radio" className="peer absolute inset-0 size-full scroll-mb-28 cursor-pointer opacity-0" {...radio} />
    <span className="grid h-full min-h-[72px] content-start gap-0.5 rounded-[14px] border-[1.5px] border-[rgb(11_34_51/0.3)] bg-white py-[13px] pl-10 pr-3 transition-colors peer-hover:border-home-celeste peer-checked:border-home-celeste-hondo peer-checked:bg-[#EAF7FD] peer-checked:shadow-[0_0_0_1px_#0A76A3,0_12px_24px_-16px_rgb(10_118_163/0.8)] peer-focus-visible:ring-2 peer-focus-visible:ring-home-celeste-hondo peer-focus-visible:ring-offset-2">
      <b className="text-[15px] leading-[1.35] text-home-fondo">
        {titulo} {monto && <span className="whitespace-nowrap">{pesos(monto)}</span>}
      </b>
      <small className="text-[13px] leading-[1.35]">{detalle}</small>
    </span>
    <span
      aria-hidden="true"
      className="pointer-events-none absolute left-3 top-4 size-[18px] rounded-full border-[1.5px] border-[rgb(11_34_51/0.5)] bg-white peer-checked:border-[6px] peer-checked:border-home-celeste-hondo"
    />
  </label>
);

const detalleDe = ({ cuotas, descuento, monto }) => {
  if (!cuotas) return "Hoy pagás el curso completo";
  return descuento ? `Hoy, la cuota 1 a ${pesos(monto)}` : "Hoy pagás la primera cuota";
};

const BotonPagar = ({ children, enviando, className }) => (
  <Button type="submit" className={cn(claseBoton(), className)}>
    {enviando ? (
      <>
        <Loader2 className="size-5 animate-spin" />
        Procesando...
      </>
    ) : (
      children
    )}
  </Button>
);

/**
 * Los datos del comprador y el pago. No pide ingresar: la cuenta sale del email (lib/compra.js).
 *  - curso: lo que dice el link (tipo, nombre, modalidad, sede); la acción vuelve a buscar el precio en la base.
 *  - pagos: las formas de pago con sus montos (lib/preventa.js). Si llevan `medio`, primero se elige transferencia o
 *    tarjeta, y recién ahí se ven los montos.
 *  - usuario: nombre, apellido y email de quien inició sesión, o null.
 *  - titulo y presencial: el nombre del curso, tal como está en la base, y si es en una sede.
 *  - sede y ayuda: la tarjeta de la sede y el link a WhatsApp, que arma la página.
 */
export default function Formulario({ curso, pagos, usuario, titulo, presencial, sede, ayuda }) {
  const [enviando, setEnviando] = useState(null); // mientras se procesa: { cuenta }, la que había al tocar el botón
  const { data: sesion } = useSession();
  // La cuenta con la que ingresó. Mientras se procesa no cambia, para que el formulario no se mueva.
  // La sesión va al final: hace falta si ingresó en otra pestaña con esta página ya abierta.
  const cuenta = enviando ? enviando.cuenta : usuario?.email ?? sesion?.user?.email;
  const router = useRouter();
  const formulario = useRef(null);
  const conMedios = !!pagos[0].medio;
  const esquema = cuenta ? esquemaCompra : esquemaInvitado;
  const form = useForm({
    resolver: zodResolver(conMedios ? esquema.required({ medio: true }) : esquema),
    defaultValues: { ...VACIO, ...usuario, medio: undefined, pagoModalidad: pagos[0].modalidad },
  });
  const [medio, pagoModalidad] = useWatch({ control: form.control, name: ["medio", "pagoModalidad"] });
  const opciones = pagos.filter(pago => pago.medio === medio); // ninguna mientras falte elegir el medio
  const pago = opciones.find(({ modalidad }) => modalidad === pagoModalidad) ?? opciones[0];
  const cuotasDespues = (pago?.cuotas ?? 1) - 1;
  const verbo = medio === "transferencia" ? "Transferir" : "Pagar";
  const boton = pago ? `${verbo} ${pesos(pago.monto)}` : "Inscribirme";

  useEffect(() => {
    // Lo que ya había escrito en esta pestaña vale más que el nombre de la cuenta. El email es siempre el de la cuenta.
    const guardado = leerComprador(cuenta);
    const valores = { ...form.getValues() };
    for (const { name } of CAMPOS) valores[name] = guardado[name] || valores[name];
    if (cuenta) {
      valores.email = cuenta;
      guardarComprador({ ...guardado, cuenta }); // lo que escribió antes de ingresar pasa a ser de esta cuenta
    }
    // La forma de pago solo si este curso la tiene: pudo elegirla para otro.
    if (pagos.some(pago => pago.modalidad === guardado.pagoModalidad)) valores.pagoModalidad = guardado.pagoModalidad;
    if (pagos.some(pago => pago.medio === guardado.medio)) valores.medio = guardado.medio;
    form.reset(valores);

    // Al volver con "Atrás", el navegador puede mostrar la página como había quedado: con el botón en espera, y con los
    // datos de quien ya terminó su compra o cerró sesión. Se vacía y se carga de nuevo, con la sesión y lo guardado de ahora.
    const alVolver = evento => {
      if (!evento.persisted) return;
      flushSync(() => form.reset({ ...form.getValues(), ...VACIO }));
      window.location.reload();
    };
    window.addEventListener("pageshow", alVolver);
    return () => window.removeEventListener("pageshow", alVolver);
    // Solo al abrir la página: después mandan los campos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pagar = async datos => {
    // Si ingresó en otra pestaña, esta cambia de cuenta sola y el cartel, arriba de todo, puede no estar a la vista.
    if (cuenta && form.getValues("email") !== cuenta) {
      form.setValue("email", cuenta);
      toast.warning(`Ahora la compra va a quedar en la cuenta ${cuenta}. Si está bien, volvé a tocar “${verbo}”.`, AVISO);
      return;
    }
    const foco = document.activeElement; // al deshabilitar los campos se pierde
    setEnviando({ cuenta });
    try {
      const { url, transferencia, error } = await iniciarCompra(curso, datos, {
        cuenta,
        pago: pagos.find(({ medio, modalidad }) => medio === datos.medio && modalidad === datos.pagoModalidad),
      });
      if (!formulario.current) return; // ya se fue a otra página, o al checkout de otro curso
      if (url) {
        window.location.assign(url); // el botón queda en espera hasta que abre Nave
        return;
      }
      if (transferencia) {
        guardarTransferencia(transferencia);
        olvidarComprador(); // la inscripción ya quedó anotada
        router.push(`/transferencia?inscripcion=${transferencia.inscripcion}`);
        return;
      }
      toast.error(error, AVISO);
    } catch (error) {
      console.error(error);
      toast.error("No pudimos iniciar el pago. Probá de nuevo y, si sigue igual, actualizá la página.", AVISO);
    }
    flushSync(() => setEnviando(null));
    if (document.activeElement === document.body) foco?.focus({ preventScroll: true });
  };

  return (
    <Form {...form}>
      <form
        ref={formulario}
        onSubmit={evento => form.handleSubmit(pagar)(evento)}
        onChange={() => guardarComprador({ ...form.getValues(), cuenta })}
      >
        {/* Hasta que carga el JavaScript no se puede escribir ni enviar: React puede descartar lo que se haya escrito
            antes, y el navegador recargaría la página con los datos en la URL.
            Mientras se procesa tampoco: ya se mandó lo que se ve.
            En compu el resumen va a la derecha y ocupa las tres filas; la última se estira para que las otras no. En el celu
            va antes de los datos. */}
        <fieldset
          disabled={!form.formState.isReady || !!enviando}
          className="mt-5 grid min-w-0 grid-cols-1 gap-3.5 tabular-nums lg:grid-cols-[minmax(0,1fr)_400px] lg:grid-rows-[auto_auto_1fr] lg:items-start lg:gap-x-7 lg:gap-y-[18px]"
        >
          {sede}

          {pagos.length > 1 && (
            <section className={tarjeta}>
              <Titulo id="como-pagar">Cómo querés pagar</Titulo>
              {conMedios && (
                <FormField
                  control={form.control}
                  name="medio"
                  render={({ field: { value, ref, ...field }, fieldState: { error } }) => (
                    <>
                      <div role="radiogroup" aria-labelledby="como-pagar" aria-describedby="falta-medio" className="mt-3 grid grid-cols-2 gap-2.5">
                        {MEDIOS.map((opcion, i) => (
                          <Opcion
                            key={opcion}
                            value={opcion}
                            checked={value === opcion}
                            ref={i ? undefined : ref} // si falta elegir, va al primero
                            {...DETALLE_MEDIO[opcion]}
                            {...field}
                          />
                        ))}
                      </div>
                      <p id="falta-medio" role="alert" className="mt-2 text-sm font-bold text-[#B93A06] empty:hidden">
                        {error?.message}
                      </p>
                    </>
                  )}
                />
              )}
              {opciones.length > 0 && (
                <FormField
                  control={form.control}
                  name="pagoModalidad"
                  render={({ field }) => (
                    <div
                      role="radiogroup"
                      aria-label={conMedios ? "En cuotas o en un pago" : "Cómo querés pagar"}
                      className={cn("mt-3 grid grid-cols-2 gap-2.5", conMedios && "motion-safe:animate-in motion-safe:fade-in")}
                    >
                      {opciones.map(opcion => (
                        <Opcion
                          key={opcion.modalidad}
                          titulo={opcion.titulo}
                          monto={opcion.valor}
                          detalle={detalleDe(opcion)}
                          {...field}
                          value={opcion.modalidad}
                          checked={pago === opcion}
                        />
                      ))}
                    </div>
                  )}
                />
              )}
            </section>
          )}

          <section className={cn(tarjeta, "max-lg:order-2")}>
            <Titulo>Tus datos</Titulo>
            {cuenta && (
              <p className="mt-2 break-words text-[15px]">
                Ingresaste como <b className="text-home-fondo">{cuenta}</b>. La compra y estos datos van a quedar en tu cuenta.
              </p>
            )}
            <div className="mt-3.5 grid gap-3.5 lg:grid-cols-2">
              {CAMPOS.filter(({ name }) => !(cuenta && name === "email")).map(campo => (
                <Campo key={campo.name} control={form.control} {...campo} />
              ))}
            </div>
            {ayuda}
          </section>

          <aside
            aria-label="Resumen de tu compra"
            className="overflow-hidden rounded-[20px] bg-[radial-gradient(90%_60%_at_100%_0%,rgb(31_179_229/0.28),transparent_70%),linear-gradient(180deg,#0B2233,#0E3A50)] text-home-gris shadow-[0_2px_6px_rgb(11_34_51/0.18),0_40px_72px_-32px_rgb(11_34_51/0.7)] max-lg:order-1 lg:sticky lg:top-[88px] lg:col-start-2 lg:row-span-3 lg:row-start-1"
          >
            {presencial && (
              <figure className="relative hidden lg:block">
                <Image
                  src="/checkout/clase-pow.webp"
                  alt="Alumnos y docente en una clase en el gimnasio"
                  width={780}
                  height={975}
                  sizes="400px"
                  className="h-[170px] w-full object-cover object-[50%_58%]"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,transparent,#0B2233)] px-6 pb-2.5 pt-[34px] text-[12.5px] text-home-blanco">
                  Clase presencial en POW
                </figcaption>
              </figure>
            )}
            <div className="p-[18px] lg:px-6 lg:pb-[22px]">
              <p className="text-[17px] font-bold leading-[1.3] text-home-blanco">{titulo}</p>
              <dl className="mt-1 text-[15px] [&>div]:flex [&>div]:justify-between [&>div]:gap-3.5 [&>div]:py-1.5 [&_dd]:text-right [&_dd]:font-bold [&_dd]:text-home-blanco">
                <div>
                  <dt>Modalidad</dt>
                  <dd>{presencial ? "Presencial" : "Online"}</dd>
                </div>
                {pago?.descuento && (
                  <>
                    <div>
                      <dt>{pago.cuotas ? cuotasDe(pago.cuotas, pago.valor) : "Curso completo"}</dt>
                      <dd className="whitespace-nowrap">{pesos(pago.total + pago.descuento.monto)}</dd>
                    </div>
                    <div>
                      <dt>
                        {pago.cuotas ? `${pago.descuento.porciento} % menos en la primera cuota` : "Beneficio de preventa"}
                        <small className="block text-[13px]">Hasta el {fechaLarga(pago.descuento.hasta)}</small>
                      </dt>
                      <dd className="whitespace-nowrap">−{pesos(pago.descuento.monto)}</dd>
                    </div>
                  </>
                )}
                {pago && (
                  <div>
                    <dt>Total del curso</dt>
                    <dd className="whitespace-nowrap">{pesos(pago.total)}</dd>
                  </div>
                )}
              </dl>
              {pago?.recargo && <p className="text-[13px]">Con tarjeta: incluye {pago.recargo} % de recargo.</p>}
              <div aria-live="polite" className="mt-3 rounded-[14px] border border-[rgb(245_248_251/0.16)] bg-[rgb(245_248_251/0.09)] px-4 py-3.5">
                {pago ? (
                  <>
                    <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-[17px] font-bold text-home-blanco">
                      {cuotasDespues ? "Hoy, la cuota 1" : "Hoy pagás"}
                      <b key={pago.monto} className="text-[34px] leading-[1.15] tracking-[-0.035em] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1">
                        {pesos(pago.monto)}
                      </b>
                    </p>
                    <p className="mt-1 text-[14px]">
                      {cuotasDespues
                        ? `Después, ${cuotasDe(cuotasDespues, pago.valor)}${pago.meses ? `, ${pago.meses}` : ""}.`
                        : "Después no pagás nada más."}
                    </p>
                  </>
                ) : (
                  <p className="text-[15px]">Elegí transferencia o tarjeta y acá ves la cuenta.</p>
                )}
              </div>
              <BotonPagar enviando={enviando} className="mt-4 w-full max-lg:hidden">
                {boton}
              </BotonPagar>
              <p className="mt-3 text-center text-[13px] empty:hidden">
                {medio === "transferencia"
                  ? "En la pantalla siguiente ves los datos para transferir."
                  : pago && "Pago seguro con Nave."}
              </p>
            </div>
          </aside>

          {/* Celu: el monto y el botón siempre a la vista, hasta que termina el formulario. */}
          <div className="sticky bottom-0 z-30 order-3 -mx-4 mt-2 grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-center gap-3 bg-home-hondo px-4 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-12px_30px_-14px_rgb(2_10_18/0.7)] lg:hidden">
            <p className="grid text-[14.5px] font-bold leading-[1.3] text-home-blanco">
              <small className="text-[13px] font-medium text-home-gris">
                {!pago ? "Falta elegir" : cuotasDespues ? "Hoy, la cuota 1" : "Hoy pagás"}
              </small>
              {!pago ? "cómo pagar" : cuotasDespues ? `y después ${cuotasDespues} más` : "el curso completo"}
            </p>
            <BotonPagar enviando={enviando} className="px-2.5">
              {boton}
            </BotonPagar>
          </div>
        </fieldset>
      </form>
    </Form>
  );
}
