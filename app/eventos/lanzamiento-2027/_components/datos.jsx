/**
 * Textos y datos de la landing del stream de lanzamiento 2027 (diseño "Landing · Stream 19/01" de Operaciones).
 * La fecha aparece en los lugares marcados con `// FECHA`: si cambia, se tocan solo esos.
 */

// Arma el link de "Agregar a mi calendario" (inicio y fin con la hora de Argentina).
export const EVENTO = {
  titulo: "Lanzamiento IdaClass 2027 · Stream en vivo",
  detalle: "Stream de lanzamiento de la Nueva Generación IdaClass 2027. El link llega por WhatsApp y email.",
  inicio: "2027-01-19T19:00:00-03:00", // FECHA
  fin: "2027-01-19T21:00:00-03:00", // FECHA
};

export const FECHA = {
  dia: "Martes 19/01", // FECHA
  hora: "19 h (ARG)", // FECHA
  duracion: "2 horas",
  formulario: "Martes 19 de enero · 19 h (ARG) · 2 horas en vivo.", // FECHA
  confirmacion: "el martes 19 de enero a las 19 h (ARG)", // FECHA
  areas: "martes 19 de enero a las 19 h", // FECHA
  cierre: "Martes 19 de enero 2027 · 19 h (ARG) · 2 horas · Online y gratis", // FECHA
};

export const LOGO_IDACLASS = { src: "/landings/logo-idaclass-academy-fondo-oscuro.png", width: 640, height: 214 };
export const INSTAGRAM = { href: "https://www.instagram.com/idaclass_oficial/", usuario: "@idaclass_oficial" };
// El mismo contacto que el pie de /sedes-oficiales.
export const WHATSAPP_HREF = "https://wa.link/8liepa";

const CARPETA = "/eventos/lanzamiento-2027";

export const CIFRAS = [
  { valor: "25 años", texto: "profesionalizando el entrenamiento" },
  { valor: "+55.000", texto: "egresados en LATAM" },
  { valor: "80%", texto: "de empleabilidad en egresados" },
  { valor: "+50 sedes", texto: "oficiales en Latam" },
];

// El cuarto momento no lleva foto: va la ilustración del birrete sobre la mancuerna.
export const MOMENTOS = [
  {
    numero: "01",
    etiqueta: "Visión de mercado",
    titulo: "Entendé hacia dónde evoluciona el fitness.",
    texto: "Identificá los cambios y las oportunidades que están redefiniendo la industria.",
    foto: `${CARPETA}/momento-vision-de-mercado.webp`,
    alt: "Speaker en escenario presentando los pilares del éxito del gimnasio",
    encuadre: "55% 40%",
  },
  {
    numero: "02",
    etiqueta: "Aprendizaje aplicado",
    titulo: "Descubrí nuevas formas de ejercer la profesión.",
    texto: "Conocé herramientas, habilidades y enfoques para responder a las nuevas demandas.",
    foto: `${CARPETA}/momento-aprendizaje-aplicado.webp`,
    alt: "Entrenador corrigiendo en vivo la técnica de una alumna con mancuernas",
    encuadre: "40% 50%",
  },
  {
    numero: "03",
    etiqueta: "Voces de la industria",
    titulo: "Aprendé de quienes conocen el mercado.",
    texto: "Especialistas, consultores y operadores compartiendo experiencias y perspectivas reales.",
    foto: `${CARPETA}/momento-voces-de-la-industria.webp`,
    alt: "Tres referentes de la industria conversando en un set de streaming",
    encuadre: "50% 30%",
  },
  {
    numero: "04",
    etiqueta: "Revelaciones exclusivas",
    titulo: "Conocé el nuevo estándar IdaClass 2027.",
    texto: "Descubrí el nuevo modelo de formación fitness que definirá a la nueva generación de entrenadores.",
  },
];

export const FOTO_EQUIPO = { src: `${CARPETA}/equipo-entrenadores-2027.webp`, alt: "Equipo de entrenadores IdaClass" };

export const AREAS = [
  { numero: "01", titulo: "Técnica", texto: "La base científica del entrenamiento, aplicada desde el primer día." },
  { numero: "02", titulo: "Experiencia de Usuario", texto: "Cómo lograr que tus clientes disfruten el proceso y lo sostengan." },
  { numero: "03", titulo: "Habilidades Humanas", texto: "Comunicación, empatía y vínculo: lo que hace que te elijan." },
  { numero: "04", titulo: "Negocio", texto: "Del título a la rentabilidad: construir y hacer crecer tu cartera." },
];

export const PERFILES = [
  { quiero: "Empezar tu carrera en fitness", descubris: "Cómo prepararte para las oportunidades del mercado." },
  { quiero: "Destacarte como entrenador", descubris: "Qué nuevas competencias necesitás desarrollar." },
  { quiero: "Hacer crecer tu gimnasio", descubris: "Qué perfil profesional puede aportar más valor a tu negocio." },
];

// Julio, Rubén e Ignacio con las mismas fotos que el home; la de Facundo viene del diseño.
export const INVITADOS = [
  { nombre: "Julio Anghilante", rol: "Fundador y CEO, IdaClass Academy", foto: "/home-nuevo/docentes/julio-anghilante.webp" },
  { nombre: "Rubén González", rol: "CEO y Founder de RG Consulting Group", foto: "/home-nuevo/docentes/ruben-gonzalez.webp" },
  { nombre: "Facundo Del Brio", rol: "Psicólogo - Coach Organizacional y de equipos", foto: `${CARPETA}/facundo-del-brio.webp` },
  { nombre: "Ignacio Avalos", rol: "Líder de operaciones IdaClass - Coach Organizacional", foto: "/home-nuevo/docentes/ignacio-avalos.webp" },
];

// Las dos cintas de la red de gimnasios, en el orden del diseño: slugs de LOGOS_SEDES del home (app/(home)/_components/datos.jsx),
// que pone los archivos y los nombres. El cruce se hace en ./secciones, para que el home no viaje en el JavaScript del formulario.
export const CINTAS_SEDES = [
  ["one", "level-gym", "wellgo", "buena-vida-club", "nitro-gym", "pignataro-group", "baika-club", "pow-training-club", "vita-gym"],
  ["ultra-fitness-center", "magic-gym", "neo", "gimnasio-graciela", "center-fit", "lgc-lugano-gym-club", "ab", "proteina-gym"],
];

// Empresas que acompañan (Club de Beneficios 2027). `alto`: alto máximo del logo en su placa, como en el diseño.
export const EMPRESAS = [
  { slug: "fitness-negocios", nombre: "Fitness + Negocios", src: `${CARPETA}/logos/fitness-negocios.webp`, alto: 64 },
  { slug: "rg-consulting-group", nombre: "RG Consulting Group", src: `${CARPETA}/logos/rg-consulting-group.webp`, cuadrado: true },
  { slug: "mir-fitness", nombre: "MIR Fitness", src: `${CARPETA}/logos/mir-fitness.webp`, alto: 72 },
  { slug: "mastertech", nombre: "Mastertech", src: `${CARPETA}/logos/mastertech.webp`, alto: 72 },
  { slug: "movement", nombre: "Movement", src: `${CARPETA}/logos/movement.webp`, alto: 68 },
  { slug: "cagym", nombre: "CaGym", src: `${CARPETA}/logos/cagym.webp`, alto: 60 },
];

// Sin las dos del diseño que estaban "a confirmar": por qué plataforma se transmite y si va a haber grabación.
export const PREGUNTAS = [
  {
    pregunta: "¿Tiene costo?",
    respuesta: "No. El stream es 100% gratuito. Solo necesitás registrarte para recibir el acceso.",
  },
  {
    pregunta: "¿Cuándo y dónde se transmite?",
    respuesta:
      "Martes 19 de enero de 2027 a las 19 h (hora de Argentina), online. Dura 2 horas. Te enviamos el link por WhatsApp y email.", // FECHA
  },
  {
    pregunta: "¿Necesito experiencia previa en fitness?",
    respuesta: "No. Está pensado para quienes quieren empezar, para entrenadores en actividad y para dueños y gerentes de gimnasios.",
  },
];
