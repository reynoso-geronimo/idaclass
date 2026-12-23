import { NextResponse } from 'next/server';
import { emailBackoffice } from '@/lib/backoffice';

// Quien no puede ver el backoffice recibe un 404, igual que en cualquier dirección que no existe. Se decide acá porque
// notFound() en la página responde con código 200: app/loading.jsx hace que la respuesta empiece a salir antes.
// Esto no es lo que cuida los datos: eso lo hace cada consulta (app/backoffice/consultas.js).
export async function proxy(request) {
  if (await emailBackoffice()) return;

  // La reescritura está en next.config.js y no acá: NextResponse.rewrite() necesita la dirección completa y, detrás de
  // nginx con https, según cómo se arranque el servidor, termina en un error 500.
  const headers = new Headers(request.headers);
  headers.set('x-sin-permiso', '1');
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: '/backoffice/:path*',
}
