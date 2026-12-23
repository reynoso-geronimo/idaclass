import { Montserrat } from "next/font/google";
import { Barra, Cierre, Como, Ecosistema, Invitados, Manifiesto, ParaVos, Pie, Portada, Que } from "./_components/secciones";

/**
 * Landing del stream de lanzamiento IdaClass 2027 (martes 19/01/2027), 2026-12: copia del diseño
 * "Landing Stream Lanzamiento IdaClass 2027 · Stream 19/01" que mandó Operaciones. Textos y datos en ./_components/datos.jsx.
 *
 * Vive dentro de /eventos para que el sitio no muestre su navbar, su footer ni su botón flotante de WhatsApp (la landing trae
 * su propia barra y su pie). Es una página propia y no una config de app/eventos/_configs porque el diseño no sigue el de
 * esas landings; esta ruta fija tiene prioridad sobre /eventos/[slug].
 *
 * Cambios respecto del diseño:
 *  - Logo real de IdaClass Academy (versión para fondo oscuro) en lugar del logotipo de texto, como en /sedes-oficiales.
 *  - El formulario es el de las landings de eventos anteriores, como pidió Operaciones (ver ./_components/registro.jsx):
 *    nombre, apellido, email y WhatsApp, y guarda en el mismo registro; sin país, ciudad ni perfil.
 *  - Sin las preguntas que el diseño dejaba "a confirmar" (plataforma y grabación).
 *  - Logos de gimnasios y fotos de Julio, Rubén e Ignacio: los mismos archivos del home.
 */

// Montserrat variable: la landing usa pesos de 400 a 700.
const montserrat = Montserrat({ subsets: ["latin"], display: "swap" });

const titulo = "Lanzamiento IdaClass 2027 · Stream en vivo y gratis | IdaClass Academy";
const descripcion =
  "Stream gratuito en vivo el martes 19 de enero a las 19 h (ARG): las nuevas reglas del fitness, las competencias que pide el mercado y el nuevo estándar de formación IdaClass 2027.";

export const metadata = {
  title: titulo,
  description: descripcion,
  openGraph: { title: titulo, description: descripcion },
};

export default function LanzamientoStream() {
  return (
    <div className={`${montserrat.className} flex min-h-screen flex-col bg-stream-fondo text-white antialiased [font-synthesis:none]`}>
      <Barra />
      <main className="flex flex-col">
        <Portada />
        <Manifiesto />
        <Como />
        <Que />
        <ParaVos />
        <Invitados />
        <Ecosistema />
        <Cierre />
      </main>
      <Pie />
    </div>
  );
}
