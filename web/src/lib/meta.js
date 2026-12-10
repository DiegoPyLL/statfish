/**
 * Metadatos de las páginas, en un solo sitio. Son la única fuente de títulos y
 * descripciones: el prerender los escribe en el <head> de cada HTML y ninguna
 * página los repite.
 *
 * `archivo` es el HTML que escribe el prerender para esa ruta. `actualizada`
 * (DD-MM-AAAA) es la fecha del último cambio del contenido; va al sitemap, en
 * AAAA-MM-DD como exige el protocolo. Toda página indexable la lleva: si falta,
 * el prerender falla. `indexar: false` saca la página de los buscadores (las de
 * error).
 *
 * `SITIO.imagen` es la imagen que se muestra al compartir cualquier página
 * (Open Graph y Twitter). Vive en `public/` y mide lo que declara.
 *
 * `SITIO.origen` es provisorio: `.example` es un dominio reservado que nunca
 * resuelve. Se cambia por el dominio real antes de publicar.
 */

export const SITIO = {
  nombre: 'Statfish',
  origen: 'https://statfish.example',
  idioma: 'es-CL',
  version: '0.1.2',
  repositorio: 'https://github.com/DiegoPyLL/statfish',
  imagen: {
    ruta: '/og.png',
    ancho: 1200,
    alto: 630,
    tipo: 'image/png',
    alt: 'Óscar, el pez óscar naranja y perla que investiga para Statfish, sobre fondo negro junto al nombre del plugin',
  },
}

export const PAGINAS = {
  '/': {
    archivo: 'index.html',
    actualizada: '10-12-2026',
    titulo: 'Statfish: simula a tus usuarios desde el código',
    descripcion:
      'Plugin de Claude Code que lee tu repo y simula a miles de usuarios en una sola tanda: quién no logra qué, en qué paso y por qué, con cifras reproducibles.',
  },
  '/documentacion': {
    archivo: 'documentacion.html',
    actualizada: '10-12-2026',
    titulo: 'Documentación de Statfish: instalación, uso y referencia',
    descripcion:
      'Instala Statfish en Claude Code, haz tu primera corrida, lee el informe y resuelve problemas. Con cada comando, el formato del modelo y las fórmulas.',
  },
  '/404': {
    archivo: '404.html',
    titulo: 'Página no encontrada — Statfish',
    descripcion: 'La página que buscas no existe.',
    indexar: false,
  },
}

/** La URL canónica de una ruta, como la verá el buscador. */
export const canonicalDe = (ruta) => `${SITIO.origen}${ruta}`
