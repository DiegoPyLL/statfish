/**
 * Los idiomas del sitio, en el orden en que se ofrecen. El código es el de la
 * carpeta de cada traducción (src/idiomas/, src/documentacion/) y el comienzo de
 * sus rutas. El español es el original: va sin prefijo.
 *
 * `lang` es el atributo del HTML, el `hreflang` y las reglas con que se escriben
 * los números; `og` es el `og:locale`.
 */
export const ORIGINAL = 'es'

export const IDIOMAS = {
  es: { nombre: 'Español', lang: 'es-CL', og: 'es_CL', prefijo: '' },
  en: { nombre: 'English', lang: 'en', og: 'en_US', prefijo: '/en' },
  pt: { nombre: 'Português', lang: 'pt-BR', og: 'pt_BR', prefijo: '/pt' },
  fr: { nombre: 'Français', lang: 'fr', og: 'fr_FR', prefijo: '/fr' },
  de: { nombre: 'Deutsch', lang: 'de', og: 'de_DE', prefijo: '/de' },
  zh: { nombre: '简体中文', lang: 'zh-Hans', og: 'zh_CN', prefijo: '/zh' },
  ja: { nombre: '日本語', lang: 'ja', og: 'ja_JP', prefijo: '/ja' },
}

/** Adónde va quien habla un idioma que no está: `x-default` en los buscadores. */
export const POR_DEFECTO = 'en'

/** Una ruta del sitio en un idioma: `/documentacion` en inglés es `/en/documentacion`, y `/`, `/en`. */
export const rutaEn = (codigo, ruta) => (ruta === '/' && IDIOMAS[codigo].prefijo) || IDIOMAS[codigo].prefijo + ruta
