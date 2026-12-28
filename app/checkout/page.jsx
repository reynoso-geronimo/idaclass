import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import { BotonHome, IconoWhatsApp } from "@/app/(home)/_components/ui";
import { SEDES, WHATSAPP, textoSede } from "@/app/personal-trainer/_components/datos";
import { armarCompra, usuarioDeLaSesion } from "@/lib/compra";
import { CursosFormacion, Horario, Sede } from "@/models/assosiations";
import Formulario from "./formulario";
import Marco, { enlace, tarjeta } from "./marco";

// De la cuenta de quien inició sesión se muestra solo el nombre. Lo demás no, porque la contraseña puede ser su documento
// (cuentaDelInvitado, en lib/compra.js), y no hace falta ser esa persona para saberlo.
const quienEs = ({ given_name, family_name, email }) => ({ nombre: given_name ?? "", apellido: family_name ?? "", email });

/** Si la página del curso muestra sus sedes (#sedes): las que tienen un horario cargado para ese curso. */
async function tieneSedes(nombre) {
  const curso = { model: CursosFormacion, where: { nombre }, required: true };
  return (await Sede.count({ include: [{ model: Horario, required: true, include: [curso] }] })) > 0;
}

/**
 * La sede que trae el link.
 *  - sede: su dirección, horario e inicio, si se saben.
 *  - elegir: a dónde ir para elegirla o cambiarla; sin eso, no se ofrece.
 */
function TarjetaSede({ lugar, sede, elegir }) {
  return (
    <section className={tarjeta} aria-label="Tu sede">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold leading-[1.2] tracking-[-0.02em] text-home-fondo">
          {lugar || (elegir ? "Todavía no elegiste sede" : "Sede a confirmar")}
        </h2>
        {elegir && (
          <Link href={elegir} className={`${enlace} shrink-0 py-2.5 text-[14.5px]`}>
            {lugar ? "Cambiar sede" : "Elegir sede"}
          </Link>
        )}
      </div>
      {sede && (
        <div className="mt-2 grid gap-3.5 rounded-xl bg-home-luz px-3.5 py-3 text-[14px] leading-[1.45] text-home-fondo">
          <p className="grid grid-cols-[20px_minmax(0,1fr)] gap-2">
            <MapPin aria-hidden="true" className="size-5 text-home-celeste-hondo" />
            <span>
              {sede.direccion || "Dirección a confirmar"}
              {sede.mapa && (
                <>
                  {" · "}
                  <a href={sede.mapa} target="_blank" rel="noopener" className={enlace}>
                    Ver mapa
                  </a>
                </>
              )}
            </span>
          </p>
          <p className="grid grid-cols-[20px_minmax(0,1fr)] gap-2">
            <Clock aria-hidden="true" className="size-5 text-home-celeste-hondo" />
            <span>
              {sede.horario || "Horario a confirmar"} · Inicio: {sede.inicio}
            </span>
          </p>
        </div>
      )}
    </section>
  );
}

// Para comprar no hace falta tener cuenta: quien no inició sesión completa sus datos y sigue.
export default async function CheckoutPage({ searchParams }) {
  const params = await searchParams;
  const parametro = nombre => [params[nombre]].flat()[0]; // si viene repetido en el link, vale el primero
  const curso = {
    tipo: parametro("tipo"),
    nombre: parametro("nombre"),
    modalidad: parametro("modalidad"),
    sede: parametro("sede"),
  };
  const [compra, usuario] = await Promise.all([armarCompra(curso), usuarioDeLaSesion()]);
  const presencial = curso.modalidad === "PRESENCIAL";
  const modalidad = presencial ? "Presencial" : "Online";

  if (!compra?.pagos.length) {
    return (
      <Marco
        titulo="Este curso no está disponible"
        bajada={
          compra
            ? `${compra.nombre} · ${modalidad}: ${compra.aviso}`
            : "Puede que el link esté incompleto o que el curso no se ofrezca en esa modalidad."
        }
        className="max-w-[620px] py-16 text-center lg:py-24"
      >
        <BotonHome href="/" className="mt-6">
          Ver los cursos
        </BotonHome>
      </Marco>
    );
  }

  const consulta = [`Hola, me estoy inscribiendo al curso de ${compra.nombre} (${modalidad}) y tengo una duda.`];
  if (compra.lugar) consulta.push(`Sede: ${compra.lugar}`);
  const esFormacion = compra.tipo === "CURSO DE FORMACION";
  // Personal Trainer tiene una página para cada modalidad. La presencial trae sus sedes, que no están en la base.
  const esPersonalTrainer = esFormacion && compra.nombre === "Personal Trainer";
  let volver = `/${esFormacion ? "cursos-formacion" : "cursos-especializados"}/${encodeURIComponent(compra.nombre)}`;
  if (esPersonalTrainer) volver = presencial ? "/personal-trainer" : "/v3/Personal-Trainer";

  let sede = null;
  if (presencial && esPersonalTrainer) {
    const datos = SEDES.find(s => textoSede(s) === compra.lugar);
    sede = <TarjetaSede lugar={compra.lugar} sede={datos} elegir={`${volver}#comprar`} />;
  } else if (presencial) {
    sede = <TarjetaSede lugar={compra.lugar} elegir={(await tieneSedes(compra.nombre)) && `${volver}#sedes`} />;
  }

  return (
    <Marco
      titulo="Tu inscripción"
      bajada={`${esFormacion ? "Curso de formación" : "Curso de especialización"} · ${compra.nombre} · ${modalidad}`}
      volver={volver}
      className="max-lg:pb-0"
    >
      {/* key: al saltar en el historial de un checkout a otro, Next reutiliza la página con el formulario del anterior. */}
      <Formulario
        key={JSON.stringify(curso)}
        curso={curso}
        pagos={compra.pagos}
        usuario={usuario && quienEs(usuario)}
        titulo={compra.nombre}
        presencial={presencial}
        sede={sede}
        ayuda={
          <a
            href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(consulta.join("\n"))}`}
            target="_blank"
            rel="noopener"
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-[14.5px] font-bold text-[#0B7A43] underline underline-offset-[3px]"
          >
            <IconoWhatsApp />
            Tengo una duda antes de pagar
          </a>
        }
      />
    </Marco>
  );
}
