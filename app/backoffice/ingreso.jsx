"use client";

import { signIn } from "next-auth/react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

// Lo que ve quien no tiene permiso. No redirige a /signin: esa página devuelve a quien ya tiene sesión, y quedaría
// en un ida y vuelta sin fin.
export default function Ingreso({ email }) {
  const pathname = usePathname();
  return (
    <main className="container flex flex-col items-center gap-4 my-12 text-center">
      {email && <p>La cuenta {email} no tiene acceso.</p>}
      <p>Para ver el backoffice, ingresá con Google con un email autorizado.</p>
      <Button onClick={() => signIn("google", { callbackUrl: pathname }, { prompt: "select_account" })}>
        Ingresar con Google
      </Button>
    </main>
  );
}
