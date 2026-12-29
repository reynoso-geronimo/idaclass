import { Montserrat } from "next/font/google";
import { hoyArgentina } from "@/lib/preventa";
import { CompraProvider } from "./_components/compra";
import BarraFija from "./_components/barra-fija";
import Graduados from "./_components/graduados";
import Programa from "./_components/programa";
import { Aprender, Certificados, Cierre, Cursar, Dudas, EquipoDocente, Inscripcion, Portada, Testimonios } from "./_components/secciones";

/**
 * Landing de compra de Personal Trainer (preventa 2027), 2026-12: copia de la landing del demo de Facundo Leston
 * (idaclass-demo-revision.lestonfacundo.workers.dev/personal-trainer) con los cambios del doc de Operaciones
 * ("Mods. landing compra"). Comparte estilo y piezas con el home (app/(home)/_components).
 * Datos y textos en ./_components/datos.jsx. Navbar y footer son los globales del sitio; el botón flotante global
 * de WhatsApp se oculta acá (components/contacto.jsx) porque la landing trae el suyo.
 */

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "500", "700"],
  display: "swap",
});

// La página queda armada y se rehace cada hora como mucho: así el descuento de la preventa se apaga solo.
export const revalidate = 3600;

export const metadata = {
  title: "Curso de Personal Trainer presencial: preventa 2027 | IdaClass Academy",
  description:
    "Convertite en Personal Trainer con IdaClass: cursada presencial en tu gimnasio sede, 4 certificados y aval internacional. Preventa 2027 en 7 cuotas de $120.000.",
};

export default function PersonalTrainer() {
  const hoy = hoyArgentina();
  return (
    <CompraProvider hoy={hoy}>
      <main className={`${montserrat.className} flex flex-col bg-home-luz text-home-tinta antialiased [font-synthesis:none]`}>
        <Portada />
        <Aprender />
        <Programa />
        <Cursar />
        <Graduados />
        <Certificados />
        <Inscripcion />
        <Testimonios />
        <EquipoDocente />
        <Dudas hoy={hoy} />
        <Cierre />
      </main>
      <BarraFija />
    </CompraProvider>
  );
}
