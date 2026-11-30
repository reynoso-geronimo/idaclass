import { Montserrat } from "next/font/google";
import Portada from "./_components/portada";
import Sedes from "./_components/sedes";
import Situaciones from "./_components/situaciones";
import Areas from "./_components/areas";
import Metodologia from "./_components/metodologia";
import Equipo from "./_components/equipo";
import Recorrido from "./_components/recorrido";
import Certificados from "./_components/certificados";
import Testimonios from "./_components/testimonios";
import Todavia from "./_components/todavia";
import Formaciones from "./_components/formaciones";
import Preguntas from "./_components/preguntas";
import WhatsAppFijo from "./_components/whatsapp-fijo";
import { PedidoProvider } from "./_components/pedido";

/**
 * Home (2026-12): copia del demo de Facundo Leston (idaclass-demo-revision.lestonfacundo.workers.dev),
 * con shadcn + Tailwind. Datos y textos en ./_components/datos.jsx; cambios respecto del demo, ahí mismo.
 * El home anterior quedó archivado en app/_archivo/home-anterior (carpeta privada: no genera ruta).
 * Navbar y footer son los globales del sitio; el botón flotante global de WhatsApp se oculta en "/"
 * (components/contacto.jsx) porque este home trae el suyo.
 */

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "500", "700"],
  display: "swap",
});

export const metadata = {
  title: "Curso de Personal Trainer online y presencial | IdaClass Academy",
  description:
    "Convertite en Personal Trainer con IdaClass: practicá desde la primera clase en la red de sedes más grande de Latam y salí con 4 certificados.",
};

export default function Home() {
  return (
    <PedidoProvider>
      <main className={`${montserrat.className} flex flex-col bg-home-luz text-home-tinta antialiased [font-synthesis:none]`}>
        <Portada />
        <Sedes />
        <Situaciones />
        <Areas />
        <Metodologia />
        <Equipo />
        <Recorrido />
        <Certificados />
        <Testimonios />
        <Todavia />
        <Formaciones />
        <Preguntas />
      </main>
      <WhatsAppFijo />
    </PedidoProvider>
  );
}
