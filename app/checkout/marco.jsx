import Link from "next/link";
import { Montserrat } from "next/font/google";
import { cn } from "@/lib/utils";

/**
 * El marco del checkout y de /gracias-compra: letra, fondo y ancho, con los colores del home. El diseño es el del
 * "carrito de preventa 2027" que pasó IdaClass (12/2026), y es el mismo para todos los cursos.
 */
const montserrat = Montserrat({ subsets: ["latin"], weight: ["500", "700"], display: "swap" });

export const tarjeta =
  "rounded-[20px] border border-[rgb(11_34_51/0.08)] bg-white p-[18px] shadow-[0_1px_2px_rgb(11_34_51/0.06),0_18px_40px_-20px_rgb(11_34_51/0.35)] lg:p-6";
export const enlace = "font-bold text-home-celeste-hondo underline underline-offset-[3px]";

export default function Marco({ titulo, bajada, volver, className, children }) {
  return (
    <main className={`${montserrat.className} grow bg-home-luz font-medium text-home-tinta antialiased`}>
      <div className={cn("mx-auto w-[min(100%_-_32px,1080px)] pb-8 pt-5 lg:pb-16 lg:pt-8", className)}>
        {volver && (
          <Link href={volver} className="inline-flex min-h-11 items-center text-[14.5px] font-bold text-home-celeste-hondo hover:underline">
            ← Volver al curso
          </Link>
        )}
        <h1 className="text-[length:clamp(30px,8vw,44px)] font-bold leading-[1.15] tracking-[-0.035em] text-home-fondo">{titulo}</h1>
        {bajada && <p className="mt-1.5 text-[15px] leading-[1.5]">{bajada}</p>}
        {children}
      </div>
    </main>
  );
}
