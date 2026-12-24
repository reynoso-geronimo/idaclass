"use client";
import TituloSeccion from "@/components/ui/titulo-seccion";
import { useEffect } from "react";
import { olvidarComprador } from "../checkout/comprador";

const Page = () => {
  // La compra terminó: que sus datos no queden cargados para la próxima persona que use esta computadora.
  useEffect(olvidarComprador, []);

  return (
    <div className="text-center">
      <TituloSeccion>Gracias por tu compra</TituloSeccion>
      <p className="text-xl">Nos pondremos en contacto contigo a la brevedad para darte acceso al aula</p>
    </div>
  );
};

export default Page;
