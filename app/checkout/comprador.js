// Lo que la persona escribió en el checkout, guardado en la pestaña (sessionStorage) y nunca en la URL.
// Así no lo escribe dos veces quien:
//  - viene de las landings v2/v3, donde ya dejó su nombre, email y teléfono;
//  - deja el checkout a medias: va a iniciar sesión, mira otra página, recarga o vuelve de Nave sin haber pagado.
// Se borra al terminar la compra (/gracias-compra) y al cerrar sesión, porque la computadora puede ser compartida.
// Lleva anotada la cuenta con la que se escribió, si había una: con otra, o sin ingresar, no se usa, porque puede haber
// otra persona en la computadora.
const CLAVE = "ida-comprador";
// Cuándo se borró, en localStorage. Chrome puede reponer sessionStorage como estaba antes de ir a pagar cuando la persona
// vuelve con "Atrás" desde /gracias-compra: lo que se guardó antes de esa hora no se usa.
const BORRADO = "ida-comprador-borrado";

export function guardarComprador(datos) {
  // Las landings mandan solo cuatro datos: si es la misma persona, no se pierde el resto de lo que ya había escrito.
  const previo = leerComprador(datos.cuenta);
  const mismaPersona = ["nombre", "apellido", "email"].every(campo => previo[campo] === datos[campo]);
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify({ ...(mismaPersona && previo), ...datos, guardado: Date.now() }));
  } catch {}
}

export function leerComprador(cuenta) {
  try {
    const datos = JSON.parse(sessionStorage.getItem(CLAVE)) ?? {};
    const borrado = datos.guardado <= Number(localStorage.getItem(BORRADO));
    return borrado || (datos.cuenta && datos.cuenta !== cuenta) ? {} : datos;
  } catch {
    return {};
  }
}

// Lo que muestra /transferencia: cuánto transferir y por qué inscripción, sin datos de la persona. Se guarda porque en el
// celu, al pasar a la app del banco, el navegador puede cerrar la página y cargarla de nuevo al volver.
const TRANSFERENCIA = "ida-transferencia";

export function guardarTransferencia(datos) {
  try {
    sessionStorage.setItem(TRANSFERENCIA, JSON.stringify(datos));
  } catch {}
}

/** El texto guardado, o null. Sin convertir, porque /transferencia necesita que sea siempre el mismo valor. */
export function leerTransferencia() {
  try {
    return sessionStorage.getItem(TRANSFERENCIA);
  } catch {
    return null;
  }
}

export function olvidarComprador() {
  try {
    sessionStorage.removeItem(TRANSFERENCIA);
    sessionStorage.removeItem(CLAVE);
    localStorage.setItem(BORRADO, Date.now());
  } catch {}
}
