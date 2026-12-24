"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getProviders, signIn, useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { iniciarCompra } from "./actions";
import { guardarComprador, leerComprador } from "./comprador";
import { esquemaCompra, esquemaInvitado, esquemaInvitadoConClave } from "./esquema";

const estiloPago = elegido =>
  `border-2 text-center leading-1 rounded-2xl transition-all w-full flex items-center justify-center cursor-pointer peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 ${
    elegido
      ? "bg-idaclass3 border-idaclass2 text-white p-2 font-black"
      : "bg-gray-400 text-white border-gray-500 p-1 font-bold"
  }`;

const CAMPOS = [
  { name: "nombre", label: "Nombre", autoComplete: "given-name" },
  { name: "apellido", label: "Apellido", autoComplete: "family-name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "pais", label: "País", autoComplete: "country-name" },
  { name: "estadoprovincia", label: "Estado / Provincia", autoComplete: "address-level1" },
  { name: "localidad", label: "Localidad", autoComplete: "address-level2" },
  { name: "direccion", label: "Dirección completa (calle y nro)", autoComplete: "street-address" },
  { name: "telefono", label: "Teléfono", type: "tel", autoComplete: "tel" },
  { name: "dni", label: "Número de DNI/RUT/CI (Nro de Identidad de tu país):", inputMode: "numeric" },
  { name: "dob", label: "Fecha de nacimiento", type: "date", autoComplete: "bday", className: "flex justify-between w-full" },
];
const VACIO = Object.fromEntries(CAMPOS.map(({ name }) => [name, ""]));

const Campo = ({ control, name, label, ...input }) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Input {...input} {...field} />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);

/**
 * Los datos del comprador y el pago. No pide ingresar: la cuenta sale del email (lib/compra.js), y acá la persona puede
 * elegirle una contraseña.
 *  - curso: lo que dice el link (tipo, nombre, modalidad, sede); la acción vuelve a buscar el precio en la base.
 *  - pagos: las formas de pago con su monto.
 *  - usuario: nombre, apellido y email de quien inició sesión, o null.
 */
export default function Formulario({ curso, pagos, usuario }) {
  const estaPagina = `/checkout?${useSearchParams()}`;
  const [conClave, setConClave] = useState(false); // si quiere elegir una contraseña para la cuenta nueva
  const [enviando, setEnviando] = useState(null); // mientras se procesa: { cuenta }, la que había al tocar el botón
  const [cuentaCreada, setCuentaCreada] = useState(null); // el email, si eligió la contraseña en esta misma compra
  const { data: sesion } = useSession();
  // La cuenta con la que ingresó. Mientras se procesa no cambia, para que el formulario no se mueva.
  // La sesión va al final: hace falta si volvió con "Atrás" a una copia de esta página de antes de ingresar.
  const cuenta = enviando ? enviando.cuenta : usuario?.email ?? cuentaCreada ?? sesion?.user?.email;
  const formulario = useRef(null);
  const form = useForm({
    resolver: zodResolver(cuenta ? esquemaCompra : conClave ? esquemaInvitadoConClave : esquemaInvitado),
    defaultValues: { ...VACIO, ...usuario, password: "", confirm: "", pagoModalidad: pagos[0].modalidad },
  });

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
    form.reset(valores);

    // Al volver con "Atrás", el navegador puede mostrar la página como había quedado: con el botón en espera, y con los
    // datos de quien ya terminó su compra o cerró sesión. Se vacía y se carga de nuevo, con la sesión y lo guardado de ahora.
    const alVolver = evento => {
      if (!evento.persisted) return;
      flushSync(() => form.reset({ ...form.getValues(), ...VACIO, password: "", confirm: "" }));
      window.location.reload();
    };
    window.addEventListener("pageshow", alVolver);
    return () => window.removeEventListener("pageshow", alVolver);
    // Solo al abrir la página: después mandan los campos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const crearLaCuenta = async ({ email, password, nombre, apellido }) => {
    // Sin conexión, signIn() sacaría a la persona del checkout para mostrarle una página de error.
    if (!(await getProviders())) throw new Error("No se pudo crear la cuenta");
    const alta = await signIn("credentials", {
      method: "register",
      redirect: false,
      email,
      password,
      given_name: nombre,
      family_name: apellido,
    });
    if (alta?.error === "CredentialsSignin") {
      flushSync(() => setEnviando(null)); // con los campos deshabilitados no se puede llevar el foco al email
      const message = "Ya hay una cuenta con este email. Destildá “Elegir una contraseña” y la compra queda en esa cuenta, o iniciá sesión.";
      form.setError("email", { message }, { shouldFocus: true });
      return false;
    }
    if (!alta?.ok) throw new Error("No se pudo crear la cuenta");
    setCuentaCreada(email);
    guardarComprador({ ...form.getValues(), cuenta: email });
    return true;
  };

  const pagar = async ({ password, confirm, ...datos }) => {
    // Si ingresó en otra pestaña, esta cambia de cuenta sola y el cartel, arriba de todo, puede no estar a la vista.
    if (cuenta && form.getValues("email") !== cuenta) {
      form.setValue("email", cuenta);
      toast.warning(`Ahora la compra va a quedar en la cuenta ${cuenta}. Si está bien, volvé a tocar “Pagar con Nave”.`);
      return;
    }
    const foco = document.activeElement; // al deshabilitar los campos se pierde
    setEnviando({ cuenta });
    const seRegistra = conClave && !cuenta;
    try {
      if (seRegistra && !(await crearLaCuenta({ ...datos, password }))) return;
      const { url, error } = await iniciarCompra(curso, datos, {
        cuenta: seRegistra ? datos.email : cuenta,
        pago: pagos.find(({ modalidad }) => modalidad === datos.pagoModalidad),
      });
      if (!formulario.current) return; // ya se fue a otra página, o al checkout de otro curso
      if (url) {
        window.location.assign(url); // el botón queda en espera hasta que abre Nave
        return;
      }
      toast.error(error);
    } catch (error) {
      console.error(error);
      toast.error("No pudimos iniciar el pago. Probá de nuevo y, si sigue igual, actualizá la página.");
    }
    flushSync(() => setEnviando(null));
    if (document.activeElement === document.body) foco?.focus({ preventScroll: true });
  };

  return (
    <div className="w-full max-w-3xl space-y-4">
      {cuenta ? (
        <p className="break-words">
          Ingresaste como <b>{cuenta}</b>. La compra y estos datos van a quedar en tu cuenta.
        </p>
      ) : (
        <p>
          No hace falta que te registres: con estos datos creamos tu cuenta. Si tu email ya tiene una, la compra queda
          ahí; para actualizar tus datos,{" "}
          <Link href={`/signin?callbackUrl=${encodeURIComponent(estaPagina)}`} className="text-idaclass3 underline">
            iniciá sesión
          </Link>
          .
        </p>
      )}

      <Form {...form}>
        <form
          ref={formulario}
          onSubmit={evento => form.handleSubmit(pagar)(evento)}
          onChange={() => guardarComprador({ ...form.getValues(), cuenta })}
        >
          {/* Hasta que carga el JavaScript no se puede escribir ni enviar: React puede descartar lo que se haya escrito
              antes, y el navegador recargaría la página con los datos en la URL.
              Mientras se procesa tampoco: ya se mandó lo que se ve. */}
          <fieldset disabled={!form.formState.isReady || !!enviando} className="min-w-0 space-y-8">
            <div>
              {CAMPOS.filter(({ name }) => !(cuenta && name === "email")).map(campo => (
                <Campo key={campo.name} control={form.control} {...campo} />
              ))}

              {!cuenta && (
                <div className="mt-6">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="elegir-clave"
                      aria-describedby={conClave ? undefined : "sin-clave"}
                      checked={conClave}
                      onCheckedChange={tildada => {
                        setConClave(tildada === true);
                        form.clearErrors("email"); // el de "ya hay una cuenta" pide justo esto
                      }}
                    />
                    <Label htmlFor="elegir-clave">Elegir una contraseña para ver mis cursos en el sitio (opcional)</Label>
                  </div>
                  {conClave ? (
                    <div className="mt-4">
                      <Campo control={form.control} name="password" label="Contraseña" type="password" autoComplete="new-password" />
                      <Campo control={form.control} name="confirm" label="Repetí tu contraseña" type="password" autoComplete="new-password" />
                    </div>
                  ) : (
                    <p id="sin-clave" className="mt-2 text-sm text-muted-foreground">
                      Si tu cuenta es nueva y no elegís una, tu contraseña va a ser tu número de documento.
                    </p>
                  )}
                </div>
              )}

              <FormField
                control={form.control}
                name="pagoModalidad"
                render={({ field }) => (
                  <FormItem className="mt-6">
                    {pagos.length > 1 && <FormLabel>Elegí una forma de pago</FormLabel>}
                    <FormControl>
                      <RadioGroup
                        aria-label="Forma de pago"
                        onValueChange={field.onChange}
                        value={field.value}
                        className="flex justify-evenly items-center h-16"
                      >
                        {pagos.map(pago => (
                          <FormItem key={pago.modalidad} className="w-full">
                            <FormControl>
                              <RadioGroupItem value={pago.modalidad} className="peer sr-only" />
                            </FormControl>
                            <FormLabel className={estiloPago(field.value === pago.modalidad)}>
                              {pago.titulo} <br /> $ {pago.monto.toLocaleString("es-AR")}
                            </FormLabel>
                          </FormItem>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button
              type="submit"
              className="w-full rounded-lg flex justify-center gap-6 items-center font-bold"
            >
              {enviando ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Procesando...
                </>
              ) : (
                "Pagar con Nave"
              )}
            </Button>
          </fieldset>
        </form>
      </Form>
    </div>
  );
}
