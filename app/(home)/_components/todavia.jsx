import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { INSCRIPCION_HREF, STREAM_HREF } from "./datos";
import { Revelar } from "./movimiento";
import { BotonWhatsApp } from "./pedido";
import { BotonHome, Disco, Golpe, bloque, envoltura, h2 } from "./ui";

const puerta =
  "flex h-full flex-col rounded-2xl border border-[rgb(245_248_251/0.12)] bg-transparent bg-[linear-gradient(160deg,rgb(18_62_85/0.75)_0%,rgb(12_42_61/0.75)_100%)] p-5 text-home-gris shadow-[inset_0_1px_0_rgb(245_248_251/0.08),0_1px_2px_rgb(2_10_18/0.5),0_18px_40px_-18px_rgb(2_10_18/0.8)] lg:p-6";
const tituloPuerta = "text-[20px] font-medium leading-[1.3] text-home-blanco lg:text-[21px]";
const textoPuerta = "mt-1.5 text-[15px] font-medium leading-[1.55]";

/**
 * 9 · Todavía lo estás pensando? Dos puertas: inscribirse (va a la página del curso de Personal Trainer) o hablar con un asesor,
 * y el stream de lanzamiento (su landing todavía no existe: "Próximamente" hasta que STREAM_HREF tenga la URL).
 */
export default function Todavia() {
  return (
    <section id="todavia" className={`relative ${bloque}`}>
      <div className={envoltura}>
        <div className="relative isolate overflow-hidden rounded-[20px] bg-[radial-gradient(56%_60%_at_85%_10%,rgb(31_179_229/0.2),transparent_72%),linear-gradient(180deg,#0B2233_0%,#0C2C41_100%)] px-5 py-8 shadow-[0_2px_6px_rgb(11_34_51/0.14),0_36px_70px_-28px_rgb(14_74_99/0.55)] lg:rounded-3xl lg:px-14 lg:py-14">
          <Disco className="-right-24 -top-24 -z-10 w-[420px] text-[rgb(31_179_229/0.22)]" />
          <Golpe />
          <div className="lg:grid lg:grid-cols-12 lg:items-end lg:gap-x-6">
            <Revelar as="h2" demora={0.08} className={cn(h2, "text-home-blanco lg:col-span-7")}>
              Todavía lo estás pensando?
            </Revelar>
            <Revelar as="p" demora={0.16} className="mt-3 text-[16px] font-medium leading-[1.6] text-home-gris lg:col-span-5 lg:col-start-8 lg:mt-0 lg:pb-2 lg:text-[17px]">
              No hace falta decidir hoy. Elegí por dónde seguir.
            </Revelar>
          </div>

          <div className="mt-7 grid gap-3 lg:mt-10 lg:grid-cols-2 lg:gap-6">
            <Revelar demora={0.24}>
              <Card id="inscribirme" className={puerta}>
                <h3 className={tituloPuerta}>Hablar con un asesor</h3>
                <p className={textoPuerta}>Te responde por WhatsApp y te acompaña con la inscripción.</p>
                <div className="mt-auto grid gap-2.5 pt-4">
                  <BotonHome href={INSCRIPCION_HREF} className="w-full">
                    Inscribirme ahora
                  </BotonHome>
                  <BotonWhatsApp puerta="asesor" variante="verde-borde" className="w-full">
                    Hablar con un asesor
                  </BotonWhatsApp>
                </div>
              </Card>
            </Revelar>
            <Revelar demora={0.31}>
              <Card id="stream" className={puerta}>
                <h3 className={tituloPuerta}>Stream de lanzamiento</h3>
                <p className={textoPuerta}>
                  Volvemos con el stream en diciembre: profes en vivo y preguntas. En enero, el lanzamiento 2027.
                </p>
                <div className="mt-auto grid pt-4">
                  {STREAM_HREF ? (
                    <BotonHome href={STREAM_HREF} className="w-full">
                      Registrate gratis acá
                    </BotonHome>
                  ) : (
                    <BotonHome variante="borde" aria-disabled="true" className="pointer-events-none w-full opacity-70">
                      Próximamente
                    </BotonHome>
                  )}
                </div>
              </Card>
            </Revelar>
          </div>
        </div>
      </div>
    </section>
  );
}
