"use client";
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { textoEnDegrade } from "@/lib/constants";
import { createContacto } from "@/app/actions";
import { guardarComprador } from "@/app/checkout/comprador";
import { Badge } from "@/components/ui/badge";

const formSchema = z.object({
  email: z.string().email({ message: "Ingresa un Email valido" }),
  nombre: z.string().min(1, { message: "Nombre es requerido" }),
  apellido: z.string().min(1, { message: "Apellido es requerido" }),
  telefono: z.string().min(8, { message: "Teléfono debe tener al menos 8 dígitos" }),
  utm_source: z.string().optional(),
  utm_medium: z.string().optional(),
  utm_campaign: z.string().optional(),
  utm_term: z.string().optional(),
  utm_content: z.string().optional()
});

const RegisterForm = () => {
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombre: "",
      apellido: "",
      email: "",
      telefono: "",
      utm_source: "",
      utm_medium: "",
      utm_campaign: "",
      utm_term: "",
      utm_content: ""
    },
  });
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const utmFields = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

    utmFields.forEach(field => {
      const value = urlParams.get(field);
      if (value) {
        form.setValue(field, value);
      }
    });
    if (session?.user) {
      form.setValue("nombre", session.user.given_name ?? "");
      form.setValue("apellido", session.user.family_name ?? "");
      form.setValue("email", session.user.email);
      form.setValue("curso", "Personal Trainer Online");
    }
  }, [session]);

  async function onSubmit(values) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "form_submit_attempt" });

    try {
      // Handle campaign registration here
      const campaignData = {
        nombre: values.nombre,
        apellido: values.apellido,
        email: values.email,
        telefono: values.telefono,
        curso: "Personal Trainer Online",
        utm_source: values.utm_source || "",
        utm_medium: values.utm_medium || "",
        utm_campaign: values.utm_campaign || "",
        utm_term: values.utm_term || "",
        utm_content: values.utm_content || "",
      };

      const contacto = await createContacto(campaignData);
      if (contacto === "success") {
        window.dataLayer.push({ event: "form_submit_success" });
      }
    } catch (error) {
      console.log(error);
    }

    // Para comprar no hace falta una cuenta: sigue en el checkout con estos datos ya cargados.
    // Va fuera del try: si no se pudo guardar el contacto, igual puede comprar.
    guardarComprador({
      nombre: values.nombre,
      apellido: values.apellido,
      email: values.email,
      telefono: values.telefono,
      cuenta: session?.user?.email,
    });
    // Si vuelve con "Atrás" y el navegador muestra la página como había quedado, que el botón no siga deshabilitado.
    window.addEventListener("pageshow", () => form.reset(form.getValues()), { once: true });
    router.push("/checkout?modalidad=ONLINE&nombre=Personal+Trainer&tipo=CURSO+DE+FORMACION");
  }

  return (
    <div className="max-w-md mx-auto  border-2 border-cyan-400 rounded-3xl p-6 relative flex flex-col">
    {/* Badge superior */}
    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
      <Badge className="bg-white border-2 border-cyan-400 text-black px-6 py-2 rounded-full text-base font-semibold text-nowrap">
        Oferta exclusiva🔥
      </Badge>
    </div>

    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="justify-between space-y-1 z-10  h-fit py-12 px-4 rounded-3xl flex-1 flex flex-col"
      >
          <h2 className="font-bold text-center text-[#22B0E6]">Completa el formulario con tus datos y cumple hoy tu sueño junto a IdaClass</h2>
      {/*   <div className="flex max-sm:flex-col max-sm:space-y-4 sm:space-x-4"> */}
          <FormField
            control={form.control}
            name="nombre"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={textoEnDegrade}>Nombre</FormLabel>
                <FormControl>
                  <Input placeholder="Nombre" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="apellido"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={textoEnDegrade}>Apellido</FormLabel>
                <FormControl>
                  <Input placeholder="Apellido" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
       {/*  </div> */}
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={textoEnDegrade}>Email</FormLabel>
              <FormControl>
                <Input placeholder="Email" readOnly={!!session?.user} {...field} />
              </FormControl>
              {session?.user && <FormDescription>Es el de tu cuenta: la compra va a quedar ahí.</FormDescription>}
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="telefono"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={textoEnDegrade}>Teléfono</FormLabel>
              <FormControl>
                <Input placeholder="Teléfono" type="tel" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="">
          <Button
            type="submit"
            disabled={form.formState.isSubmitting || form.formState.isSubmitSuccessful}
            className="w-full mt-3 rounded-3xl"
          >
            Inscribirme Ahora
          </Button>
        </div>
      </form>
    </Form>
    </div>
  );
};

export default RegisterForm;
