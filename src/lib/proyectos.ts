import { getCollection, type CollectionEntry } from 'astro:content';

export type Proyecto = CollectionEntry<'proyectos'>;

// Cómo se llama y en qué orden aparece cada grupo en /proyectos/
export const GRUPOS = [
  { tipo: 'Modelación', titulo: 'Modelación numérica', ancla: 'modelacion' },
  { tipo: 'HPC', titulo: 'Computación de alto rendimiento (HPC)', ancla: 'hpc' },
  { tipo: 'Software', titulo: 'Software científico', ancla: 'software' },
  { tipo: 'Datos', titulo: 'Análisis de datos', ancla: 'datos' },
  { tipo: 'Web', titulo: 'Desarrollo web', ancla: 'web' },
] as const;

export const nombreGrupo = (tipo: string) => GRUPOS.find((g) => g.tipo === tipo)?.titulo ?? tipo;

// Proyectos publicados (sin borradores), del más reciente al más antiguo.
export async function proyectosPublicados(): Promise<Proyecto[]> {
  const todos = await getCollection('proyectos', ({ data }) => !data.borrador);
  return todos.sort((a, b) => (b.data.fin ?? 9999) - (a.data.fin ?? 9999) || b.data.inicio - a.data.inicio);
}

// "2019", "2018 – 2019" o "2025 – hoy"
export function periodo(p: Proyecto): string {
  const { inicio, fin } = p.data;
  if (fin === undefined) return `${inicio} – hoy`;
  return inicio === fin ? `${inicio}` : `${inicio} – ${fin}`;
}
