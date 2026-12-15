# Sitio personal — Keiner Ruiz

Sitio estático hecho con [Astro](https://astro.build) y publicado en <https://4ucune.github.io>.

## Comandos

| Comando           | Qué hace                                          |
| ----------------- | ------------------------------------------------- |
| `npm install`     | Instala las dependencias (solo la primera vez)    |
| `npm run dev`     | Servidor local en http://localhost:4321 con recarga automática |
| `npm run build`   | Genera el sitio final en `dist/`                  |
| `npm run preview` | Sirve `dist/` para revisarlo antes de publicar    |

## Dónde está cada cosa

| Quiero…                         | Edito…                                       |
| ------------------------------- | -------------------------------------------- |
| Cambiar correo, enlaces o foto  | `src/config.ts`                              |
| Agregar un proyecto             | Copiar `src/content/proyectos/_plantilla.md` |
| Agregar una publicación         | `src/data/publicaciones.yaml`                |
| Actualizar la hoja de vida      | `src/data/cv.ts`                             |
| Cambiar colores o tipografía    | `src/styles/global.css`                      |
| Agregar un curso en HTML        | `public/cursos/<nombre>/curso.html` + copiar `src/pages/cursos/javascript.astro` |

## Publicar

Cada `git push` a la rama `main` dispara `.github/workflows/deploy.yml`, que construye el sitio
y lo publica en GitHub Pages en 1–2 minutos.

**Recordatorio:** este sitio es público. Nada de teléfonos, cédula, dirección ni datos
institucionales sin autorización.
