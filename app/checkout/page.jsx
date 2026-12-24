import Link from "next/link";
import { Button } from "@/components/ui/button";
import TituloSeccion from "@/components/ui/titulo-seccion";
import { armarCompra, usuarioDeLaSesion } from "@/lib/compra";
import Formulario from "./formulario";

// De la cuenta de quien inició sesión se muestra solo el nombre. Lo demás no, porque la contraseña puede ser su documento
// (cuentaDelInvitado, en lib/compra.js), y no hace falta ser esa persona para saberlo.
const quienEs = ({ given_name, family_name, email }) => ({ nombre: given_name ?? "", apellido: family_name ?? "", email });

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

  if (!compra?.pagos.length) {
    return (
      <main className="container flex flex-col justify-center items-center gap-6 my-12 text-center">
        <TituloSeccion>ESTE CURSO NO ESTÁ DISPONIBLE</TituloSeccion>
        <p>
          {compra
            ? `${compra.nombre} - ${compra.modalidad}: ${compra.aviso}`
            : "Puede que el link esté incompleto o que el curso no se ofrezca en esa modalidad."}
        </p>
        <Button asChild>
          <Link href="/">Ver los cursos</Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="container flex flex-col justify-center items-center gap-2 mb-8">
      <div className="container flex flex-col justify-center items-center gap-2 text-center">
        <TituloSeccion>RESUMEN DE TU COMPRA</TituloSeccion>
        <h2>{compra.tipo}</h2>
        <h2>{compra.nombre}</h2>
        <h2>{compra.modalidad}</h2>
      </div>
      <TituloSeccion>DATOS DE CONTACTO</TituloSeccion>
      {/* key: al saltar en el historial de un checkout a otro, Next reutiliza la página con el formulario del anterior. */}
      <Formulario
        key={JSON.stringify(curso)}
        curso={curso}
        pagos={compra.pagos}
        usuario={usuario && quienEs(usuario)}
      />
    </main>
  );
}
