import { Montserrat } from "next/font/google";
import { SEDES } from "../_components/datos";
import { beneficioVigente } from "../_components/precios";
import Formulario from "./formulario";

/**
 * Checkout de la preventa 2027 de Personal Trainer, sin registro: datos de contacto, medio de pago, plan y
 * el desglose con lo que se paga hoy. Llega desde el bloque de compra de la landing con ?sede=<id>.
 * Los montos salen de ../_components/precios.js y el servidor los vuelve a calcular al cobrar (./actions.js).
 */
const montserrat = Montserrat({ subsets: ["latin"], weight: ["300", "500", "700"], display: "swap" });

export const metadata = {
  title: "Inscripción a Personal Trainer: preventa 2027 | IdaClass Academy",
  robots: { index: false },
};

export default async function Inscripcion({ searchParams }) {
  const { sede } = await searchParams;
  const inicial = SEDES.find((s) => s.id === sede)?.id || "";
  // Esta página se arma en cada visita (lee la sede de la URL), así que el HTML ya sale con el beneficio que vale
  // en ese momento: sin JavaScript no se ve una promo vencida.
  return (
    <main className={`${montserrat.className} min-h-[70vh] bg-home-luz px-4 py-10 text-home-tinta antialiased [font-synthesis:none] lg:py-16`}>
      <Formulario sedeInicial={inicial} beneficioInicial={beneficioVigente()} />
    </main>
  );
}
