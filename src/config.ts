// Datos personales del sitio. Se escriben UNA SOLA VEZ aquí y todas las
// páginas los leen de este archivo (así no quedan enlaces rotos o repetidos).
// Nunca pongas aquí teléfono, cédula ni dirección: este sitio es público.

export const SITIO = {
  nombre: 'Keiner José Ruiz Murillo',
  nombreCorto: 'Keiner Ruiz',
  rol: 'Ingeniero oceanográfico',
  descripcion:
    'Ingeniero oceanográfico: modelación numérica de procesos costeros, transporte de sedimentos, HPC y desarrollo de software científico.',
  ubicacion: 'San Andrés de Tumaco, Nariño, Colombia',
  institucion: 'Centro de Investigaciones Oceanográficas e Hidrográficas del Pacífico',
  correo: 'keiner.ruizm@gmail.com',
  github: 'https://github.com/4ucune',
  linkedin: 'https://www.linkedin.com/in/4ucune', // verifica que sea tu URL real
  orcid: null as string | null,                     // p. ej. 'https://orcid.org/0000-0000-0000-0000'
  foto: null as string | null,                      // p. ej. '/foto.jpg' (copia la imagen a public/)
  cvPdf: null as string | null,                     // p. ej. '/cv.pdf' (versión SIN teléfonos)
};

export const MENU = [
  { texto: 'Proyectos', href: '/proyectos/' },
  { texto: 'Publicaciones', href: '/publicaciones/' },
  { texto: 'Cursos', href: '/cursos/' },
  { texto: 'CV', href: '/cv/' },
];
