import { IDIOMAS, rutaEn } from '../lib/idiomas.js'
import { useIdioma } from './Idioma.jsx'

/**
 * Los enlaces a esta misma página en cada idioma, cada uno con su nombre propio.
 * Desde la 404 llevan a la portada: en otro idioma tampoco existe lo que se
 * buscaba. Al pasar de uno a otro se conserva la sección (lib/seccion.js).
 */
export default function Idiomas({ atributos }) {
  const { codigo: actual, base } = useIdioma()
  return (
    <ul {...atributos}>
      {Object.entries(IDIOMAS).map(([codigo, { nombre, lang }]) => (
        <li key={codigo}>
          <a
            href={rutaEn(codigo, base === '/404' ? '/' : base)}
            hrefLang={lang}
            lang={lang}
            aria-current={codigo === actual ? 'true' : undefined}
          >
            {nombre}
          </a>
        </li>
      ))}
    </ul>
  )
}
