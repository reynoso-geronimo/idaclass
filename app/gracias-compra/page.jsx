"use client";
import { useEffect } from "react";
import { olvidarComprador } from "../checkout/comprador";
import Marco from "../checkout/marco";

const Page = () => {
  // La compra terminó: que sus datos no queden cargados para la próxima persona que use esta computadora.
  useEffect(olvidarComprador, []);

  return (
    <Marco
      titulo="Gracias por tu compra"
      bajada="Nos pondremos en contacto contigo a la brevedad para darte acceso al aula"
      className="max-w-[620px] py-16 text-center lg:py-24"
    />
  );
};

export default Page;
