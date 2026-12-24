import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

// Siempre es esta, de Argentina: proxy.js intentaba poner la de cada visitante, pero no llegaba hasta acá.
const userIP = "190.183.21.152"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}


export default async function getCountryCodeFromIP() {
  try {

    const respuesta = await fetch(`https://get.geojs.io/v1/ip/country/${userIP}.json`)
    //console.log(`https://get.geojs.io/v1/ip/country/{${userIP}}/.json`)
    const codigoPais = respuesta.json()

    return codigoPais;
  } catch (error) {
    console.error('Error al obtener la ubicación:', error);
    return "BR";
  }
}


export function calcularPreciosCurso(precio, descuento = 0, cuotas = 1, usd = false) {
  const precioBeca = Math.round(precio - precio * descuento / 100);
  const cuotaPrecio = usd
    ?
    Math.floor(((precio / cuotas) - ((precio / cuotas) * 25 / 100)))
    :
    Math.floor(((precio / cuotas) - ((precio / cuotas) * 25 / 100)) / 100) * 100

  return {
    precioBeca,
    cuotaPrecio,
  };
}

// Aviso de inscripción cerrada que Operaciones carga desde Strapi, por modalidad.
// Devuelve el texto a mostrar en lugar de "Inscribirme ahora", o null si la inscripción está abierta.
export function avisoInscripcion(curso, modalidad) {
  const aviso = modalidad === "ONLINE" ? curso?.aviso_inscripcion_online : curso?.aviso_inscripcion_presencial;
  return aviso?.trim() || null;
}