// Colecciones de contenido: Astro valida cada archivo contra estos esquemas.
// Si a un proyecto le falta un campo obligatorio, el sitio NO compila y te dice cuál.
import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

// Un archivo .md por proyecto en src/content/proyectos/
const proyectos = defineCollection({
  loader: glob({ base: './src/content/proyectos', pattern: '**/*.md' }),
  schema: z.object({
    titulo: z.string(),
    resumen: z.string(),                       // una línea para la lista
    tipo: z.enum(['Modelación', 'HPC', 'Software', 'Datos', 'Web']),
    inicio: z.number().int(),                  // año de inicio
    fin: z.number().int().optional(),          // año de fin (vacío = en curso)
    lugar: z.string().optional(),              // institución o contexto
    tecnologias: z.array(z.string()).default([]),
    enlaces: z.record(z.string(), z.string()).default({}), // { Código: 'https://…' }
    destacado: z.boolean().default(false),
    borrador: z.boolean().default(false),      // true = no se publica
  }),
});

// Todas las publicaciones en un solo archivo: src/data/publicaciones.yaml
const publicaciones = defineCollection({
  loader: file('src/data/publicaciones.yaml'),
  schema: z.object({
    anio: z.number().int(),
    tipo: z.enum(['Artículo', 'Capítulo', 'Informe', 'Ponencia', 'Datos', 'Tesis']),
    autores: z.array(z.string()),
    titulo: z.string(),
    publicado_en: z.string(),
    enlaces: z.record(z.string(), z.string()).default({}),
  }),
});

export const collections = { proyectos, publicaciones };
