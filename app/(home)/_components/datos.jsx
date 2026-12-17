/**
 * Datos del home: todo lo que es contenido (textos de WhatsApp, sedes, profes, reseñas, formaciones, preguntas, fechas).
 * Origen: demo de Facundo Leston (idaclass-demo-revision.lestonfacundo.workers.dev, devolución de IdaClass del 27/11/2026).
 * Cambios respecto del demo:
 *  - WhatsApp: el número de asesores de IdaClass (el mismo del botón flotante del sitio), no el de la demo.
 *  - "Inscribirme ahora" lleva al formulario de la landing de Personal Trainer (registro + conversión en GTM),
 *    salvo el de "Todavía lo estás pensando", que va directo a la landing de compra (doc "Mods. Home", 16/12/2026).
 *  - Sin los recuadros "se completa con el equipo" ni los "a confirmar" (en el demo solo se ven con ?pendientes).
 */

export const WHATSAPP = "5491152594355";
export const PROGRAMA_HREF = "/v3/Personal-Trainer#form";
export const SEDES_OFICIALES_HREF = "/sedes-oficiales";
// Landing de compra: por ahora el demo de Facundo; cambiar acá cuando esté subida con la URL de IdaClass.
export const COMPRA_HREF = "https://idaclass-demo-revision.lestonfacundo.workers.dev/personal-trainer/#programa";
// Landing del stream de lanzamiento: todavía no existe. Mientras sea null, el botón dice "Próximamente" y no lleva a ningún lado.
export const STREAM_HREF = null;

// Primera línea de cada mensaje de WhatsApp. Las de CON_SITUACION suman la situación elegida en el bloque 3.
export const PUERTAS = {
  asesor: "Hola, quiero hablar con un asesor por el curso de Personal Trainer. Vi la web.",
};
export const CON_SITUACION = ["asesor"];

export const SITUACIONES = [
  {
    id: "apasiona",
    titulo: "Quiero trabajar de lo que me apasiona",
    mensaje: "quiero trabajar de lo que me apasiona",
    desc: "Buscás una salida laboral rápida y segura para generar ingresos propios haciendo lo que amás, sin estar atado a un empleo tradicional que no te motiva ni te llena.",
    foto: "/home-nuevo/13-43-900.webp",
    alt: "Espalda de un profe con la remera de IdaClass: Personal Trainer, motiva, entrena, transforma",
  },
  {
    id: "criterio",
    titulo: "Quiero entrenar con criterio propio",
    mensaje: "quiero entrenar con criterio propio",
    desc: (
      <>
        Estás cansado de ir al gimnasio, seguir rutinas genéricas de internet y sentir que nadie te corrige. Necesitás
        dominar la biomecánica y el <strong>porqué</strong> científico de cada ejercicio.
      </>
    ),
    foto: "/home-nuevo/07-43-900.webp",
    alt: "Alumna de IdaClass haciendo peso muerto con la barra cargada",
  },
  {
    id: "certificar",
    titulo: "Necesito certificar mis conocimientos",
    mensaje: "necesito certificar mis conocimientos",
    desc: "Ya tenés pasión por el fitness, pero te falta el respaldo institucional de peso y la estructura técnica profesional para que los gimnasios y clientes confíen en vos.",
    foto: "/home-nuevo/08-43-900.webp",
    alt: "Profe de IdaClass en el press de banca, con la remera de la academia",
  },
];

// Lista 2027 (respuesta de "Cuándo empieza?"): el texto cambia solo a las 0 h del martes 15/12, hora argentina.
export const LISTA_2027 = {
  apertura: "2026-12-15T00:00:00-03:00",
  antes: { faq: "se abre el martes 15/12." },
  desde: { faq: "ya está abierta." },
};

// Logos de la carpeta "LOGOS PARTNERS" (27/11). w/h = tamaño original; medidaLogo los iguala por superficie.
const SEDES = [
  ["center-fit", "Center Fit", 185],
  ["pow-training-club", "POW Training Club", 278],
  ["lgc-lugano-gym-club", "LGC Lugano Gym Club", 142],
  ["vita-gym", "Vita Gym", 187],
  ["anyma-fitnessclub", "Anyma Fitnessclub", 223],
  ["proteina-gym", "Proteína Gym", 120],
  ["ab", "AB", 101],
  ["gimnasio-graciela", "Gimnasio Graciela", 161],
  ["pignataro-group", "Pignataro Group", 219],
  ["nitro-gym", "Nitro Gym", 117],
  ["magic-gym", "Magic Gym", 99],
  ["level-gym", "Level Gym", 889],
  ["buena-vida-club", "Buena Vida Club", 255],
  ["neo", "Neo", 241],
  ["ultra-fitness-center", "Ultra Fitness Center", 693],
  ["wellgo", "Wellgo", 640],
  ["one", "One", 188],
  ["baika-club", "Baika Club", 132],
];

// Todos con el mismo peso a la vista: por superficie y no por alto (como el demo).
function medidaLogo(w0, h0 = 120) {
  const r = w0 / h0;
  let h = Math.min(40, Math.sqrt(2000 / r));
  let w = h * r;
  if (w > 118) {
    w = 118;
    h = w / r;
  }
  return { w: Math.round(w), h: Math.round(h) };
}

export const LOGOS_SEDES = SEDES.map(([slug, nombre, w]) => ({
  slug,
  nombre,
  src: `/home-nuevo/sedes/${slug}.webp`,
  ...medidaLogo(w),
}));

export const AREAS = [
  { titulo: "01. Criterio técnico", texto: "Aprendé a evaluar, programar y adaptar cada entrenamiento, y a fundamentar cada decisión.", icono: "pesa" },
  { titulo: "02. Habilidades humanas", texto: "Incorporá las habilidades para escuchar, comunicar, motivar y sostener la adherencia de tus alumnos.", icono: "corazon" },
  { titulo: "03. Experiencia del cliente", texto: "Diseñá para cada cliente una experiencia personalizada, segura y consistente.", icono: "personas" },
  { titulo: "04. Visión de negocio", texto: "Construí tu carrera: captá clientes y generá ingresos sostenibles.", icono: "maletin" },
];

export const PRACTICAS = [
  { foto: "/home-nuevo/03-1080.webp", texto: "Práctica en grupo, con el profe en la máquina", alt: "Práctica en grupo del curso de Personal Trainer, con el profe en la máquina" },
  { foto: "/home-nuevo/04-1080.webp", texto: "Práctica en Nitro Gym", alt: "Profe de IdaClass explicando al grupo durante una práctica en Nitro Gym" },
  { foto: "/home-nuevo/05-1080.webp", texto: "Clase en POW Training Club", alt: "Clase del curso de Personal Trainer en POW Training Club" },
  { foto: "/home-nuevo/06-1080.webp", texto: "Práctica con pesas rusas", alt: "Alumnos del curso de Personal Trainer practicando con pesas rusas" },
];

export const METODOLOGIA = [
  {
    id: "practicas",
    titulo: "Prácticas reales en gimnasios aliados",
    texto: "Aprendé haciendo y ganá confianza desde el primer día. Viví experiencias reales en gimnasios, practicá junto a tus docentes y compañeros para desarrollar la experiencia necesaria y dar tus primeros pasos con seguridad.",
    conPracticas: true,
  },
  {
    id: "hibrida",
    titulo: "Academia híbrida inteligente",
    texto: "Aprendé la teoría de manera simple y desde donde estés. Accedé a videos, material de lectura y autoevaluaciones en nuestro campus. Para que disfrutes el aprendizaje y avances con confianza.",
  },
  {
    id: "blandas",
    titulo: "Habilidades blandas y de negocio",
    badge: "Pioneros",
    texto: "Somos pioneros en incorporar competencias humanas. Aprendé a generar vínculos desde una comunicación empática para captar, fidelizar y retener clientes. Con una mirada comercial basada en la experiencia del usuario.",
  },
  {
    id: "proyectos",
    titulo: "Desarrollo de proyectos",
    texto: "A través de proyectos personales, vas a poder aprender a establecer metas personales, desarrollar tu marca personal, generar oportunidades laborales y cómo emprender.",
  },
  {
    id: "bolsa",
    titulo: "Bolsa de trabajo y pasantías",
    texto: "Accedé a nuestra bolsa de trabajo y pasantías en gimnasios.",
  },
];

// Equipo docente: carpeta "FOTOS PROFESIONALES" del Drive (16/12/2026), una subcarpeta por área y
// "Nombre - Formación" en el nombre de cada foto. Fotos recortadas a 4:5 en public/home-nuevo/docentes.
// Luisa Ahumada estaba en ÁREA TÉCNICA y va en habilidades blandas (confirmado). Marcelo Ducca vino sin formación.
export const AREAS_DOCENTES = {
  tecnica: "Área técnica",
  blandas: "Habilidades blandas",
  negocio: "Área de negocio",
};
export const DOCENTES = [
  { nombre: "Julio Anghilante", formacion: "CEO y Fundador de IdaClass, Coach Ontológico", area: "negocio", foto: "/home-nuevo/docentes/julio-anghilante.webp" },
  { nombre: "Ariel Tejera", formacion: "Magíster en Alto Rendimiento Deportivo", area: "tecnica", foto: "/home-nuevo/docentes/ariel-tejera.webp" },
  { nombre: "Juan Manuel Renda", formacion: "Lic. en Kinesiología y Fisiatría, Magíster en Educación Física", area: "tecnica", foto: "/home-nuevo/docentes/juan-manuel-renda.webp" },
  { nombre: "Pablo Pascualini", formacion: "Lic. en Educación Física y Vicedirector Depto. Cs. de la Salud y Deporte", area: "tecnica", foto: "/home-nuevo/docentes/pablo-pascualini.webp" },
  { nombre: "Emilio Masabeu", formacion: "Kinesiólogo UBA", area: "tecnica", foto: "/home-nuevo/docentes/emilio-masabeu.webp" },
  { nombre: "Leandro Sánchez", formacion: "Prof. Nacional de Educación Física", area: "tecnica", foto: "/home-nuevo/docentes/leandro-sanchez.webp" },
  { nombre: "Florencia Scarmano", formacion: "Prof. Nacional de Educación Física", area: "tecnica", foto: "/home-nuevo/docentes/florencia-scarmano.webp" },
  { nombre: "Marcelo Ducca", formacion: null, area: "tecnica", foto: "/home-nuevo/docentes/marcelo-ducca.webp" },
  { nombre: "Luisa María Ahumada", formacion: "Coach Ontológico Profesional y Máster en PNL", area: "blandas", foto: "/home-nuevo/docentes/luisa-maria-ahumada.webp" },
  { nombre: "Ignacio Avalos", formacion: "Coach Laboral y Líder de Operaciones de IdaClass", area: "blandas", foto: "/home-nuevo/docentes/ignacio-avalos.webp" },
  { nombre: "Hernán Fernández Vila", formacion: "Socio y Director de RG Consulting", area: "negocio", foto: "/home-nuevo/docentes/hernan-fernandez-vila.webp" },
  { nombre: "Rubén González", formacion: "Adm. de Empresas y fundador de RG Consulting", area: "negocio", foto: "/home-nuevo/docentes/ruben-gonzalez.webp" },
];

export const MODULOS = [
  "Entrenamiento para principiantes",
  "Entrenamiento de la fuerza",
  "Entrenamiento funcional e híbrido",
  "Habilidades blandas & negocio",
];

export const CERTIFICADOS = [
  "Certificación IdaClass con autenticación QR.",
  "Certificados adicionales por 4 formaciones extra (SkillClass).",
  "Otros beneficios: acceso a webinars con expertos, material interactivo y autoevaluaciones, y acceso a comunidad exclusiva.",
];

// Reseñas de la ficha de Google "IdaClass Academy" (leídas el 27/11/2026), tal cual las escribieron; […] = parte cortada.
export const GOOGLE = { nota: "4,9", total: 53, link: "https://share.google/mMbZ7mDGTT57F7Xog" };
export const RESENAS = [
  {
    nombre: "Cinthia Lucero",
    cuando: "marzo 2026",
    texto: "[…] Cuando empese tenía muchos miedo e inseguridades pero no me desvíe de mí objetivo de ayudar a las personas. El 8 de marzo en el día de la mujer abrí mí estudio Forte woman para hacer entrenamientos personalizados. […]",
  },
  {
    nombre: "Yesica Gonzalez",
    cuando: "septiembre 2026",
    texto: "Mi experiencia en Idaclass fue mucho más que hacer un curso. Entré con muchas ganas de aprender […] pero también con el miedo de no estar a la altura o de no poder lograrlo. […] fui ganando confianza en mí misma. […]",
  },
  {
    nombre: "Amor Propio",
    cuando: "septiembre 2026",
    texto: "Espetacular el curso de Personal Trainer. Te preparan para salir a trabajar 💪🏼 Ya tengo tres alumnas y recién termine el curso ❤️ Genios 😊",
  },
  {
    nombre: "Juan Roman Silva Toledo",
    cuando: "mayo 2026",
    texto: "Me brindaron herramientas y conocimientos no sólo útiles, sinó muy prácticos y efectivos; los profes muy buenos, amables y muy atentos. La atención de secretaría 10 puntos. Excelente academia y muy completa la carrera. […]",
  },
  {
    nombre: "Alejandra Vega",
    cuando: "octubre 2026",
    texto: "Mi experiencia con el curso y con la academia fue excepcional […] Nos dejaron herramientas muy valiosas, ya sea tanto en lo académico como en lo comercial. […]",
  },
  {
    nombre: "Daniela Ibarra",
    cuando: "octubre 2026",
    texto: "Acabo de terminar los curso y la verdad que estoy más que feliz de haber elegido hacerlo acá, súper completo material […] decidí continuar y realizar el de nutrición deportiva!!! Sede Mendoza un lujo vivir está experiencia..",
  },
];

// Otras formaciones: sin Personal Trainer ni Instructor de Musculación y sin precio; "Ver más" va a la página del curso.
export const FORMACIONES = [
  {
    nombre: "Preparación Física Deportiva",
    foto: "/home-nuevo/curso-preparacion-fisica-720.webp",
    href: "/cursos-formacion/Preparación Física Deportiva",
    alt: "Profe corrigiendo a un alumno que hace flexiones con soportes",
  },
  {
    nombre: "Gestión de Gimnasio",
    foto: "/home-nuevo/curso-gestion-gimnasio-720.webp",
    href: "/cursos-formacion/Gestión de Gimnasio",
    alt: "Entrenador con una planilla, revisando el plan con una alumna en la sala",
  },
  {
    nombre: "Envejecimiento Activo",
    foto: "/home-nuevo/curso-envejecimiento-activo-720.webp",
    href: "/cursos-formacion/Envejecimiento Activo",
    alt: "Mujer mayor sonriendo, sentada en el piso del gimnasio después de entrenar",
  },
];

// La respuesta de "Cuándo empieza?" depende de la fecha de la lista 2027: la arma preguntas.jsx.
export const PREGUNTAS = [
  { p: "Cuánto dura?", r: "6 meses." },
  {
    p: "Cómo se cursa?",
    r: "Online en vivo, con una clase de 2 horas por semana y la grabación de cada clase, o presencial en una sede de la red. La teoría está en el campus: videos, material de lectura y autoevaluaciones.",
  },
  { p: "Qué necesito para anotarme?", r: "Tener 18 años, o 16 con autorización. Para cursar presencial se pide apto médico." },
  { p: "Cuándo empieza?", lista: true },
  {
    p: "Sirve para trabajar?",
    r: "Al terminar tenés tus certificados con código QR y acceso a la bolsa de trabajo y a pasantías en gimnasios. Durante el curso trabajás tu marca personal y habilidades comerciales para trabajar en un gimnasio o por tu cuenta.",
  },
];
