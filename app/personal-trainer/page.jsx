import { Montserrat } from "next/font/google";
import { CompraProvider } from "./_components/compra";
import BarraFija from "./_components/barra-fija";
import Graduados from "./_components/graduados";
import { beneficioVigente } from "./_components/precios";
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

export const metadata = {
  title: "Curso de Personal Trainer presencial: preventa 2027 | IdaClass Academy",
  description:
    "Convertite en Personal Trainer con IdaClass: cursada presencial en tu gimnasio sede, 4 certificados y aval internacional. Preventa 2027 en 7 cuotas sin interés.",
};

// La página se sirve ya armada y se vuelve a armar, como mucho, cada 5 minutos. Hace falta por el beneficio de la
// primera cuota: el HTML dice si vale o no según la hora del servidor, y así deja de anunciarlo a los pocos
// minutos de vencer aunque el visitante no tenga JavaScript (con JavaScript se apaga en el momento, compra.jsx).
export const revalidate = 300;

export default function PersonalTrainer() {
  return (
    <CompraProvider beneficioInicial={beneficioVigente()}>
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
        <Dudas />
        <Cierre />
      </main>
      <BarraFija />
    </CompraProvider>
  );
}
