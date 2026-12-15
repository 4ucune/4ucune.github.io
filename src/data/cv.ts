// Datos de la hoja de vida (tomados del CV en PDF).
// Para actualizar el CV del sitio, edita solo este archivo.

export const perfil =
  'Ingeniero oceanográfico con experiencia en modelación numérica de procesos costeros y oceánicos, desarrollo de software científico y computación de alto rendimiento (HPC). Especializado en hidrodinámica, transporte de sedimentos y automatización de flujos de trabajo con Python.';

// La ruta laboral: de dónde vengo y hacia dónde voy. "actual" se resalta.
export const ruta = [
  { etapa: 'Ingeniería oceanográfica' },
  { etapa: 'Modelación numérica costera' },
  { etapa: 'HPC y software científico' },
  { etapa: 'Desarrollo web (ADSO)', actual: true },
];

// Áreas de trabajo (se muestran en el inicio). "ancla" lleva al grupo en /proyectos/
export const areas = [
  {
    area: 'Modelación numérica',
    texto: 'Hidrodinámica costera, circulación oceánica y transporte de sedimentos con Delft3D 4, XBeach, CROCO, MOHID y SMC.',
    ancla: null as string | null, // 'modelacion' cuando haya proyectos publicados de este tipo
  },
  {
    area: 'Computación de alto rendimiento',
    texto: 'Administración de clústeres con Slurm y compilación de modelos numéricos (Fortran, C++, Bash).',
    ancla: null, // 'hpc'
  },
  {
    area: 'Software científico',
    texto: 'Automatización de flujos de trabajo y control de calidad de datos oceanográficos con Python.',
    ancla: 'software',
  },
  {
    area: 'Comunicación de datos',
    texto: 'Visualización de resultados científicos y herramientas web para presentarlos de forma clara a público no experto.',
    ancla: null,
  },
];

export const experiencia = [
  {
    fecha: 'feb. 2025 – hoy',
    cargo: 'Investigador – Modelación de transporte de sedimentos',
    lugar: 'Centro de Investigaciones Oceanográficas e Hidrográficas del Pacífico · San Andrés de Tumaco, Nariño',
    logros: [
      'Administración de la infraestructura HPC y del clúster de modelación numérica.',
      'Compilación de modelos numéricos como Delft3D 4 y XBeach.',
      'Calibración y validación del módulo de sedimentos para las bahías de Tumaco y Buenaventura.',
      'Campañas de campo y recolección de muestras para la validación del modelo.',
    ],
    proyectos: ['hpc-delft3d-xbeach', 'sedimentos-tumaco-buenaventura'],
  },
  {
    fecha: 'abr. 2023 – dic. 2024',
    cargo: 'Investigador científico',
    lugar: 'Centro de Investigaciones Oceanográficas e Hidrográficas del Pacífico · San Andrés de Tumaco, Nariño',
    logros: [
      'Recolección, procesamiento, análisis y control de calidad de información oceánica de campañas de campo y monitoreos costeros.',
      'Contribución a la mejora de los productos del proyecto VIOC.',
      'Desarrollo de una herramienta de escritorio para automatizar el control de calidad de datos CTD.',
    ],
    proyectos: ['control-calidad-ctd'],
  },
  {
    fecha: 'mar. 2019 – dic. 2019',
    cargo: 'Investigador – Modelación numérica',
    lugar: 'Centro de Investigaciones Oceanográficas e Hidrográficas del Caribe · Cartagena, Bolívar',
    logros: [
      'Implementación y validación del modelo MOHID para apoyar operaciones de búsqueda y rescate en el mar Caribe colombiano.',
      'Compilación e implementación del modelo CROCO para estudiar la circulación oceánica en la cuenca del Pacífico colombiano.',
    ],
    proyectos: ['mohid-busqueda-rescate', 'croco-pacifico'],
  },
  {
    fecha: 'jun. 2018 – jul. 2019',
    cargo: 'Investigador – Modelación de transporte de sedimentos',
    lugar: 'Universidad de Antioquia · Turbo, Antioquia',
    logros: [
      'Modelación numérica y análisis del transporte de sedimentos en seis ambientes costeros del mar de Antioquia con XBeach, SMC y Delft3D.',
    ],
    proyectos: ['sedimentos-antioquia'],
  },
];

export const educacion = [
  {
    fecha: 'En curso',
    titulo: 'Tecnología en Análisis y Desarrollo de Software (ADSO)',
    lugar: 'Servicio Nacional de Aprendizaje (SENA) · Virtual',
    notas: [] as string[],
  },
  {
    fecha: '2019 – 2021 · Sin titulación',
    titulo: 'Maestría en Ciencias en Oceanografía Física',
    lugar: 'CICESE · Ensenada, México',
    notas: [
      'Créditos académicos completos (100 %); tesis no defendida.',
      'Proyecto de tesis: Modelación numérica del transporte de sedimentos en el Alto Golfo de California. Director: Dr. Rafael Ramírez Mendoza.',
    ],
  },
  {
    fecha: '2012 – 2017',
    titulo: 'Ingeniería Oceanográfica',
    lugar: 'Universidad de Antioquia · Turbo, Antioquia',
    notas: [
      'Tesis: Análisis de los modos propios de oscilación de la bahía de Cartagena (Colombia). Director: PhD. Vladimir Giovanni Toro Valencia.',
    ],
  },
];

export const habilidades = [
  { area: 'Programación', items: ['Python', 'Fortran', 'C++', 'Bash', 'MATLAB', 'JavaScript'] },
  { area: 'Modelos numéricos', items: ['CROCO', 'ROMS', 'FVCOM', 'XBeach', 'Delft3D 4', 'SMC', 'MOHID', 'WAVEWATCH III'] },
  { area: 'HPC', items: ['Slurm', 'Administración de clústeres', 'Compilación de modelos'] },
  { area: 'Oceanografía', items: ['Oceanografía física', 'Hidrodinámica costera', 'Transporte de sedimentos', 'Morfodinámica costera'] },
  { area: 'Idiomas', items: ['Español (nativo)', 'Inglés (intermedio)'] },
];

// Ordenadas por relevancia. "url" solo para enlaces de verificación SIN datos personales
// (los códigos de los certificados del SENA contienen la cédula: no se publican).
export const certificaciones: { titulo: string; lugar: string; horas: number; anio?: number; url?: string }[] = [
  { titulo: 'Introduction to Delft3D Modeling', lugar: 'IHE Delft Institute for Water Education', horas: 40, anio: 2024 },
  {
    titulo: 'Fundamentals of Ocean Forecasting',
    lugar: 'Cátedra UNESCO ICMPA, GGOSSS, Université d’Abomey-Calavi y Ocean Prediction DCC',
    horas: 28,
    anio: 2026,
    url: 'https://www.futurelearn.com/certificates/f3w3ehf',
  },
  { titulo: 'Introducción al análisis de datos climáticos y de cambio climático', lugar: 'Programa de Investigación en Cambio Climático, UNAM', horas: 10, anio: 2026 },
  { titulo: 'Despliegue de aplicaciones y servicios en contenedores Docker', lugar: 'SENA', horas: 48, anio: 2025 },
  { titulo: 'Conceptualización del lenguaje de programación C++', lugar: 'SENA', horas: 40, anio: 2025 },
  { titulo: 'Estructura del lenguaje de programación C++ (nivel I)', lugar: 'SENA', horas: 40, anio: 2025 },
  { titulo: 'Procesamiento y análisis de información satelital del océano', lugar: 'Universidad de Antioquia', horas: 15 },
];

export const distinciones = [
  'Beca Alianza Medellín–Antioquia para estudios de pregrado.',
  'Beca CONACyT para estudios de maestría.',
];
