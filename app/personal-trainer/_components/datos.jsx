/**
 * Datos de la landing de compra de Personal Trainer (preventa 2027): todo lo que es contenido vive acá.
 * Origen: demo de Facundo Leston (idaclass-demo-revision.lestonfacundo.workers.dev/personal-trainer, 10/12/2026)
 * + los cambios del doc "cambios web idaclass", pestaña "Mods. landing compra" (17/12/2026).
 * Cambios respecto del demo:
 *  - WhatsApp: el número de asesores de IdaClass, no el de la demo.
 *  - "Inscribirme ahora" va al checkout del sitio (Nave) con la sede elegida, no a WhatsApp (ver linkInscripcion).
 *  - Sin los recuadros "se completa con el equipo" ni los "a confirmar" del demo.
 */

export const WHATSAPP = "5491152594355";

export const MENSAJES = {
  asesor: "Hola, quiero hablar con un asesor por el curso de Personal Trainer. Vi la web.",
};

// BLOQUE DE COMPRA. Precios, cuotas e inicio se cambian solo acá (también los usa la pregunta de medios de pago).
export const COMPRA = {
  etiqueta: "Pre Venta exclusiva 2027",
  lista: "$ 1.120.000", // precio de lista: va tachado
  descuento: "-25% OFF",
  cuotas: 7,
  cuota: "$120.000",
  precio: "$840.000",
  inicio: "Abril 2027",
  cupos: "Cupos limitados",
  modalidad: "Presencial",
  certificado: "Incluido, con QR",
  garantias: ["Pago seguro con Nave", "Botón de arrepentimiento"],
};

/**
 * A dónde lleva "Inscribirme ahora" con una sede elegida: el checkout del sitio (app/checkout), el mismo que usa
 * la página del curso para la modalidad presencial. El monto lo calcula el checkout desde la base
 * (precio_presencial con 25 % y las cuotas del curso): tiene que coincidir con COMPRA.
 */
export function linkInscripcion(sede) {
  const params = new URLSearchParams({
    modalidad: "PRESENCIAL",
    sede: `${sede.gimnasio} (${sede.lugar})`,
    nombre: "Personal Trainer",
    tipo: "CURSO DE FORMACION",
  });
  return `/checkout?${params}`;
}

// Filtro del desplegable de sedes, en el orden que pidió Operaciones.
export const ZONAS = [
  { id: "caba", nombre: "Buenos Aires (CABA)" },
  { id: "oeste", nombre: "Buenos Aires (Zona Oeste)" },
  { id: "norte", nombre: "Buenos Aires (Zona Norte)" },
  { id: "sur", nombre: "Buenos Aires (Zona Sur)" },
  { id: "interior", nombre: "Interior" },
  { id: "exterior", nombre: "Exterior" },
];

/**
 * Sedes 2027, del Excel de Operaciones (leído el 17/12/2026): zona, gimnasio, dirección, mapa, horario y primer inicio.
 * horario: "" = todavía sin confirmar (las celdas naranjas del Excel): se muestra "Horario a confirmar".
 * Zona Sur todavía no tiene sedes cargadas. One Gym (Entre Ríos) no tiene dirección cargada.
 */
export const SEDES = [
  // CABA
  { id: "vita-sports-parque-patricios", zona: "caba", gimnasio: "Vita Sports", lugar: "Parque Patricios", direccion: "Av. Entre Ríos 1893, Parque Patricios, CABA", mapa: "https://share.google/eMp77Jv4KwVJWz6tx", horario: "Sábados de 8 a 10 hs", inicio: "10/04" },
  { id: "lugano-gym-villa-lugano", zona: "caba", gimnasio: "Lugano Gym", lugar: "Villa Lugano", direccion: "Zelarrayán 5740, Villa Lugano, CABA", mapa: "https://maps.app.goo.gl/uLowmrnnhjmVfp2t7", horario: "Sábados de 14 a 16 hs", inicio: "10/04" },
  { id: "red-fit-belgrano", zona: "caba", gimnasio: "Red Fit", lugar: "Belgrano", direccion: "Moldes 2206, Belgrano, CABA", mapa: "https://maps.app.goo.gl/K3h6p2LrpzA38ERZ6", horario: "", inicio: "10/04" },
  { id: "red-fit-villa-devoto", zona: "caba", gimnasio: "Red Fit", lugar: "Villa Devoto", direccion: "Av. Francisco Beiró 5480, Villa Devoto, CABA", mapa: "https://maps.app.goo.gl/PuiSScEGptkoJwZT8", horario: "", inicio: "10/04" },
  { id: "club-liniers", zona: "caba", gimnasio: "Club Liniers (Red Fit)", lugar: "Liniers", direccion: "Palmar 703, Liniers, CABA", mapa: "https://maps.app.goo.gl/Uqn2ose2YEbe21EeA", horario: "", inicio: "10/04" },
  { id: "ultra-fitness-palermo", zona: "caba", gimnasio: "Ultra Fitness", lugar: "Palermo", direccion: "Av. Córdoba 3358, Palermo, CABA", mapa: "https://maps.app.goo.gl/wgT9QAihhiDk2Y2R9", horario: "", inicio: "10/04" },
  { id: "ultra-fitness-san-telmo", zona: "caba", gimnasio: "Ultra Fitness", lugar: "San Telmo", direccion: "Cochabamba 458, San Telmo, CABA", mapa: "https://maps.app.goo.gl/FseSXqUn7hJNcHVr6", horario: "", inicio: "10/04" },
  { id: "action-fitness-la-paternal", zona: "caba", gimnasio: "Action Fitness", lugar: "La Paternal", direccion: "San Blas 2441, La Paternal, CABA", mapa: "https://maps.app.goo.gl/YSqscD5y84SHqvDw5", horario: "Sábados de 14 a 16 hs", inicio: "10/04" },
  // Zona Norte
  { id: "pow-training-club-bella-vista", zona: "norte", gimnasio: "POW Training Club", lugar: "Bella Vista", direccion: "Dr. Pedro A. Pardo 1150, Muñiz, Buenos Aires", mapa: "https://share.google/tX3mqhxzDnzXskqSQ", horario: "2 turnos: sábados de 9 a 11 hs y de 15.30 a 17.30 hs", inicio: "10/04" },
  { id: "center-fit-san-miguel", zona: "norte", gimnasio: "Center Fit", lugar: "San Miguel", direccion: "Domingo Faustino Sarmiento 1729, San Miguel, Buenos Aires", mapa: "https://g.co/kgs/T7izuHx", horario: "Sábados de 13 a 15 hs", inicio: "10/04" },
  { id: "proteina-jose-c-paz", zona: "norte", gimnasio: "Proteína", lugar: "José C. Paz", direccion: "Gaspar Campos 5875, José C. Paz, Buenos Aires", mapa: "https://g.co/kgs/wScnF3c", horario: "Sábados de 8 a 10 hs", inicio: "10/04" },
  { id: "ab-club-campana", zona: "norte", gimnasio: "AB Club", lugar: "Campana", direccion: "Av. Rivadavia 1230, Campana, Buenos Aires", mapa: "https://maps.app.goo.gl/PuXd8spFJCFFexeB8", horario: "Sábados de 13 a 15 hs", inicio: "10/04" },
  { id: "nitro-gym-villa-ballester", zona: "norte", gimnasio: "Nitro Gym", lugar: "Villa Ballester", direccion: "Independencia 5047, Villa Ballester, Buenos Aires", mapa: "https://maps.app.goo.gl/AsnR8tqSE8nVjFmDA", horario: "", inicio: "11/04" },
  // Zona Oeste
  { id: "nitro-gym-moreno", zona: "oeste", gimnasio: "Nitro Gym", lugar: "Moreno", direccion: "Claudio María Joly 2626, Moreno, Buenos Aires", mapa: "https://maps.app.goo.gl/fMwsYYS2AzJCg2kt9", horario: "", inicio: "11/04" },
  { id: "gimnasio-graciela-isidro-casanova", zona: "oeste", gimnasio: "Gimnasio Graciela", lugar: "Isidro Casanova", direccion: "Roma 3029, Isidro Casanova, Buenos Aires", mapa: "https://g.co/kgs/KtNrRe2", horario: "Sábados de 9 a 11 hs", inicio: "10/04" },
  { id: "pignataro-group-lujan", zona: "oeste", gimnasio: "Pignataro Group", lugar: "Luján", direccion: "Sofía Piñeyro 1824, Luján, Buenos Aires", mapa: "https://maps.app.goo.gl/mVNcmL6mcSMAUQa28", horario: "Sábados de 14 a 16 hs", inicio: "10/04" },
  { id: "nitro-gym-san-justo", zona: "oeste", gimnasio: "Nitro Gym", lugar: "San Justo", direccion: "Diego Armando Maradona 3057, San Justo, Buenos Aires", mapa: "https://share.google/RBvVfL1hYdA3UTF9O", horario: "2 turnos: sábados de 9.30 a 11.30 hs y de 14 a 16 hs", inicio: "10/04" },
  // Interior
  { id: "magicgam-misiones", zona: "interior", gimnasio: "Magicgam", lugar: "Posadas, Misiones", direccion: "Av. Trincheras de San José 1828, Posadas, Misiones", mapa: "https://g.co/kgs/n5tMeSB", horario: "Sábados de 13 a 15 hs", inicio: "10/04" },
  { id: "level-gym-catamarca", zona: "interior", gimnasio: "Level Gym", lugar: "Catamarca", direccion: "Rivadavia 580, San Fernando del Valle de Catamarca", mapa: "https://maps.app.goo.gl/nLtRz9Gwh3MXXNgf7", horario: "Sábados de 8 a 10 hs", inicio: "10/04" },
  { id: "buena-vida-rio-negro", zona: "interior", gimnasio: "Buena Vida", lugar: "Cipolletti, Río Negro", direccion: "Belgrano 61, Cipolletti, Río Negro", mapa: "https://maps.app.goo.gl/WC9ziVHruB7aZuy76", horario: "Sábados de 11 a 13 hs", inicio: "10/04" },
  { id: "level-gym-moron-mendoza", zona: "interior", gimnasio: "Level Gym Morón", lugar: "Mendoza, Centro", direccion: "Av. San Martín 1027, esquina Morón, Mendoza", mapa: "https://maps.app.goo.gl/ZzTzyNUokptoxwb46", horario: "Sábados de 10 a 12 hs", inicio: "10/04" },
  { id: "level-gym-nation-mendoza", zona: "interior", gimnasio: "Level Gym Nation", lugar: "Mendoza, Centro", direccion: "Av. Mitre y Gral. Paz, Mendoza", mapa: "https://maps.app.goo.gl/ofz3GLgZduQdg4LVA", horario: "2 turnos: sábados de 13 a 15 hs y de 15 a 17 hs", inicio: "10/04" },
  { id: "level-gym-giol-mendoza", zona: "interior", gimnasio: "Level Gym Giol", lugar: "Maipú, Mendoza", direccion: "Dionisio Herrero 29, Maipú, Mendoza", mapa: "https://maps.app.goo.gl/RgRTfaHdubkmtLbGA", horario: "", inicio: "10/04" },
  { id: "level-gym-acceso-este-mendoza", zona: "interior", gimnasio: "Level Gym Acceso Este", lugar: "Guaymallén, Mendoza", direccion: "25 de Mayo, Lateral Sur del Acceso Este 4600, Guaymallén, Mendoza", mapa: "https://maps.app.goo.gl/uBi6Bsqwj84a5ceo7", horario: "", inicio: "10/04" },
  { id: "level-gym-panamericana-mendoza", zona: "interior", gimnasio: "Level Gym Panamericana", lugar: "Luján de Cuyo, Mendoza", direccion: "Luján de Cuyo, Mendoza", mapa: "https://maps.app.goo.gl/QQzXw8QQ3cA5hFD6A", horario: "Sábados de 9 a 11 hs", inicio: "10/04" },
  { id: "level-gym-san-luis", zona: "interior", gimnasio: "Level Gym", lugar: "San Luis", direccion: "Chacabuco 1023, San Luis", mapa: "https://maps.app.goo.gl/bwghx2ZWaELjdUEM7", horario: "", inicio: "10/04" },
  { id: "one-gym-entre-rios", zona: "interior", gimnasio: "One Gym", lugar: "Entre Ríos", direccion: "", mapa: "", horario: "", inicio: "10/04" },
  { id: "neo-gym-entre-rios", zona: "interior", gimnasio: "Neo Gym", lugar: "Gualeguaychú, Entre Ríos", direccion: "Urquiza 660, Gualeguaychú, Entre Ríos", mapa: "https://maps.app.goo.gl/rBRr1trLUZRm19Z16", horario: "Sábados de 8 a 10 hs", inicio: "10/04" },
  { id: "santa-fe-san-juan", zona: "interior", gimnasio: "Santa Fe", lugar: "San Juan", direccion: "Santa Fe Oeste 659, San Juan", mapa: "https://maps.app.goo.gl/riUX71PW5E2NNCCW8", horario: "", inicio: "10/04" },
  { id: "baika-club-libertador-san-juan", zona: "interior", gimnasio: "Baika Club Libertador", lugar: "Rivadavia, San Juan", direccion: "Av. Libertador Gral. San Martín 5111, Rivadavia, San Juan", mapa: "https://maps.app.goo.gl/69idfDySPvxicvZj7", horario: "Sábados de 9 a 11 hs", inicio: "10/04" },
  { id: "jockey-gym-independencia-tucuman", zona: "interior", gimnasio: "Jockey Gym Independencia", lugar: "San Miguel de Tucumán", direccion: "Gral. José de San Martín 451, San Miguel de Tucumán, Tucumán", mapa: "https://maps.app.goo.gl/nPvrtESRq9EF2QrQ8", horario: "", inicio: "10/04" },
  { id: "fits-gym-salta", zona: "interior", gimnasio: "Fits Gym", lugar: "Salta", direccion: "Los Mandarinos 170, Salta", mapa: "https://maps.app.goo.gl/b6Mmso3UPCKpjF3k7", horario: "Sábados de 9 a 11 hs", inicio: "10/04" },
  // Exterior
  { id: "go-fit-paraguay", zona: "exterior", gimnasio: "Go Fit", lugar: "Fernando de la Mora, Paraguay", direccion: "11 de Setiembre, Fernando de la Mora, Paraguay", mapa: "https://maps.app.goo.gl/6gWaftc8XWSj4AvJA", horario: "", inicio: "10/04" },
];

export const CIFRAS = [
  { num: "+55.000", texto: "egresados en Latam" },
  { num: "25", texto: "años de trayectoria" },
  { num: "80 %", texto: "de empleabilidad" },
];

export const APRENDER = [
  "Evaluar a una persona y diseñar su plan de entrenamiento desde cero",
  "Aplicar anatomía, biomecánica y nutrición para el fitness",
  "Obtener y aplicar habilidades blandas y de negocio en tus objetivos",
  "Manejar una sala de musculación, dictar clases de funcional, HIIT y entrenamiento híbrido",
  "Trabajar en un gimnasio, emprender un negocio fitness o tener alumnos personalizados",
  "Adquirir experiencia y seguridad a través de la práctica con alumnos reales",
];

// PROGRAMA DE ESTUDIO: 3 módulos y los anexos. items = un renglón por ítem; anexos = "Anexo N: título" (+ texto si hay).
export const PROGRAMA = [
  {
    rotulo: "Módulo 1",
    titulo: "Entrenamiento para principiantes",
    items: [
      "Introducción a la anatomía humana y su importancia.",
      "Habilidades motoras básicas y específicas (HMB y HME): definición y aplicación.",
      "Capacidades condicionales, fuerza, velocidad, resistencia y flexibilidad, conceptos y ejemplos específicos.",
      "Introducción a las capacidades coordinativas.",
      "Planos y ejes corporales.",
      "Planificación inicial y desarrollo práctico.",
      "Entrenamiento en circuito: tipos, descansos y utilización de elementos.",
      "Evaluación y testeos para principiantes: importancia y protocolos.",
    ],
  },
  {
    rotulo: "Módulo 2",
    titulo: "Entrenamiento de la fuerza",
    items: [
      "Principios y leyes del entrenamiento: conceptos y ejemplos.",
      "Componentes de la carga: volumen, intensidad, densidad, entre otros. Definición y aplicación. Modalidad de variación. Ondulaciones.",
      "Percepción subjetiva del esfuerzo PSE y escala de Borg.",
      "Sistemas energéticos y ejemplos de aplicación.",
      "Maquinaria en gimnasios y materiales para entrenar en el hogar y al aire libre.",
      "Introducción a la biomecánica aplicada.",
      "Metodología de la enseñanza del movimiento.",
      "Errores y correcciones técnicas: importancia y detección.",
      "Relación con la metodología, regresión y ejecución técnica.",
    ],
  },
  {
    rotulo: "Módulo 3",
    titulo: "Entrenamiento funcional e híbrido",
    items: [
      "Historia y diferencias del entrenamiento funcional.",
      "Patrones del movimiento humano y ejercicios funcionales.",
      "Cadenas cinéticas y capacidades biomotoras.",
      "Técnicas de enseñanza de ejercicios de levantamiento olímpico.",
      "Nutrición y suplementación deportiva: aspectos fundamentales.",
    ],
  },
  {
    rotulo: "Anexos",
    titulo: "Habilidades blandas & negocio · Anatomía, Fisiología y Biomecánica",
    anexos: [
      {
        titulo: "Anexo 1: Habilidades blandas & negocio",
        texto: "Comunicación asertiva, habilidades digitales, marca personal, experiencia de usuario, retención, manejo de cartera de clientes y fidelización.",
      },
      { titulo: "Anexo 2: Anatomía, Fisiología y Biomecánica" },
    ],
  },
];

export const CURSAR = [
  { titulo: "Práctica presencial", texto: "2 h por semana en tu gimnasio sede, entrenando con alumnos reales y un docente a cargo." },
  { titulo: "Teoría a tu ritmo", texto: "Videos resumen y material de lectura en el campus virtual, a tu ritmo en la semana." },
  { titulo: "Tutorías", texto: "Foro de consultas y clases de refuerzo para que ninguna duda te frene." },
  { titulo: "Aprender haciendo", texto: "Proyectos para armar tu plan de carrera, tu marca personal y conseguir tu primer alumno." },
  { titulo: "Clases especiales", texto: "Masterclasses y webinars con expertos internacionales." },
  { titulo: "Comunidad", texto: "Grupos de apoyo, mentoría y networking que acompañan tu formación." },
];

// "+55.000 graduados": los 5 videos de su Instagram (mp4 720 px en /personal-trainer/casos, póster caso-N.webp).
export const CASOS = [
  { n: 1, dur: "1:14", nombre: "Selene Gallotti", dato: "Alumna de IdaClass", alt: "Selene Gallotti, alumna de IdaClass, con la remera de POW Training Club, hablando a cámara en el gimnasio" },
  { n: 2, dur: "1:56", nombre: "La China", dato: "Dejó la oficina por el fitness", alt: "La China, egresada de IdaClass, contando su historia en el gimnasio" },
  { n: 3, dur: "1:03", nombre: "Mateo Cariola", dato: "Hoy ya ejerce la profesión", alt: "Mateo Cariola, alumno de IdaClass, hablando a cámara en una sala de musculación" },
  { n: 4, dur: "1:49", nombre: "Iri", dato: "Alumna graduada de IdaClass", alt: "Iri, graduada de IdaClass, respondiendo una entrevista en el gimnasio" },
  { n: 5, dur: "1:28", nombre: "Fran", dato: "3 alumnos fijos antes de recibirse", alt: "Fran, alumno de IdaClass, respondiendo una entrevista en el gimnasio" },
];

export const CERTIFICADOS = [
  "Certificación IdaClass con autenticación QR.",
  "Certificados adicionales por 4 formaciones extra (SkillClass).",
  "Otros beneficios: acceso a webinars con expertos, material interactivo y autoevaluaciones, y acceso a comunidad exclusiva.",
];

/**
 * Equipo docente: fotos de la carpeta de Drive que mandó Operaciones (16/12/2026), una subcarpeta por área.
 * Nombre y formación salen del nombre de cada archivo; Marcelo Ducca vino sin formación.
 * pos = object-position del recorte 4:5 (las fotos vienen en distintas proporciones).
 */
export const DOCENTES = [
  { foto: "ariel-tejera.webp", nombre: "Ariel Tejera", formacion: "Magíster en Alto Rendimiento Deportivo", area: "Área técnica" },
  { foto: "juan-manuel-renda.webp", nombre: "Juan Manuel Renda", formacion: "Lic. en Kinesiología y Fisiatría, Magíster en Educación Física", area: "Área técnica" },
  { foto: "pablo-pascualini.webp", nombre: "Pablo Pascualini", formacion: "Lic. en Educación Física y Vicedirector del Depto. de Cs. de la Salud y Deporte", area: "Área técnica" },
  { foto: "emilio-masabeu.webp", nombre: "Emilio Masabeu", formacion: "Kinesiólogo UBA", area: "Área técnica" },
  { foto: "luisa-maria-ahumada.webp", nombre: "Luisa María Ahumada", formacion: "Coach Ontológico Profesional y Máster en PNL", area: "Área técnica" },
  { foto: "leandro-sanchez.webp", nombre: "Leandro Sanchez", formacion: "Prof. Nacional de Educación Física", area: "Área técnica" },
  { foto: "florencia-scarmano.webp", nombre: "Florencia Scarmano", formacion: "Prof. Nacional de Educación Física", area: "Área técnica" },
  { foto: "marcelo-ducca.webp", nombre: "Marcelo Ducca", formacion: "", area: "Área técnica" },
  { foto: "ignacio-avalos.webp", nombre: "Ignacio Avalos", formacion: "Coach Laboral y Líder de Operaciones de IdaClass", area: "Área de habilidades blandas" },
  { foto: "julio-anghilante.png", nombre: "Julio Anghilante", formacion: "CEO y Fundador de IdaClass, Coach Ontológico", area: "Área de negocio" },
  { foto: "ruben-gonzales.jpeg", nombre: "Ruben Gonzales", formacion: "Adm. de Empresas y fundador de RG Consulting", area: "Área de negocio" },
  { foto: "hernan-fernandez-vila.jpeg", nombre: "Hernán Fernandez Vila", formacion: "Socio y Director de RG Consulting", area: "Área de negocio" },
];

// Preguntas frecuentes (doc del 17/12). r puede ser un texto o JSX.
export const PREGUNTAS = [
  {
    p: "¿El curso es 100% presencial?",
    r: "El curso es híbrido: vas a tener 2 hs de práctica por semana en tu gimnasio sede, con alumnos reales y un docente a cargo. La teoría la ves a tu ritmo en el campus virtual.",
  },
  {
    p: "¿Cómo accedo a los materiales?",
    r: "Una vez que te inscribas, te contactarán desde la administración de IdaClass por WhatsApp y te darán acceso a nuestro campus virtual, donde verás videos resumen y material de lectura, a tu ritmo en la semana.",
  },
  {
    p: "¿Qué incluye el curso con mi inscripción?",
    r: (
      <>
        Todo lo que figura en{" "}
        <a href="#cursar" className="text-home-fondo underline underline-offset-[3px]">
          Así es cursar en IdaClass
        </a>
        , más arriba, y el certificado con QR.
      </>
    ),
  },
  { p: "¿Qué aval tiene el curso y la certificación?", r: "Certificación IdaClass con autenticación QR." },
  {
    p: "¿Hay beneficios si me anoto ahora?",
    r: `¡Sí! Tenés un 25% de descuento aplicado a todas las cuotas, además de cuotas fijas sin interés, congelando el valor en ${COMPRA.cuota} mensuales (promoción exclusiva en preventa, ahorrás $280.000). Accedés a clases exclusivas de verano y asegurás tu cupo: una vez que se llenan, se cierra la inscripción.`,
  },
  {
    p: "¿Cuáles son los medios de pago?",
    r: `Pago seguro a través de Nave: ${COMPRA.cuotas} cuotas de ${COMPRA.cuota} sin interés u ${COMPRA.precio} en un solo pago (25% de descuento aplicado).`,
  },
];
