// Lo que la persona escribió en el checkout, guardado en la pestaña (sessionStorage) y nunca en la URL.
// Así no lo escribe dos veces quien:
//  - viene de las landings v2/v3, donde ya dejó su nombre, email y teléfono;
//  - deja el checkout a medias: va a iniciar sesión, mira otra página, recarga o vuelve de Nave sin haber pagado.
// Se borra al terminar la compra (/gracias-compra) y al cerrar sesión, porque la computadora puede ser compartida.
// Lleva anotada la cuenta con la que se escribió, si había una: con otra no se usa, porque es de otra persona.
// Lo escrito con una cuenta, o con su email antes de ingresar, vale más que los datos guardados en ella.
const CLAVE = "ida-comprador";

export function guardarComprador({ password, confirm, ...datos }) {
  // Las landings mandan solo cuatro datos: si es la misma persona, no se pierde el resto de lo que ya había escrito.
  const previo = leerComprador();
  const mismaPersona = ["nombre", "apellido", "email"].every(campo => previo[campo] === datos[campo]);
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify({ ...(mismaPersona && previo), ...datos }));
  } catch {}
}

export function leerComprador(cuenta) {
  try {
    const datos = JSON.parse(sessionStorage.getItem(CLAVE)) ?? {};
    return cuenta && datos.cuenta && datos.cuenta !== cuenta ? {} : datos;
  } catch {
    return {};
  }
}

export function olvidarComprador() {
  try {
    sessionStorage.removeItem(CLAVE);
  } catch {}
}
