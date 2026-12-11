import { Fragment } from 'react'

import { idDe, resolverEnlace, textoPlano } from '../lib/markdown.js'
import EnlaceExterno from './EnlaceExterno.jsx'
import { useIdioma } from './Idioma.jsx'

/** Qué es cada bloque de código, para saber dónde se escribe. Solo la salida del motor no se copia. */
export const rotulosDe = ({ terminal, salida }) => ({ bash: terminal, claude: 'Claude Code', toml: 'TOML', json: 'JSON', text: salida })

/** Un bloque de código en una ficha, con su rótulo y su botón de copiar (lo activa lib/copiar.js). */
function Bloque({ lang, text }) {
  const { t } = useIdioma()
  const rotulo = rotulosDe(t.documentacion.rotulos)[lang]
  if (!rotulo) throw new Error(`bloque de código sin rótulo: «${lang}»`)
  return (
    <div className="ficha bloque">
      <div className="bloque-cabeza">
        <span>{rotulo}</span>
        {lang !== 'text' && (
          <button type="button" className="copiar" data-copiar="">
            <span className="copiar-texto">{t.copiar.boton}</span>
            <span className="oculto">{t.copiar.codigo}</span>
          </button>
        )}
      </div>
      <pre tabIndex={0}>
        <code>{text}</code>
      </pre>
      <p className="oculto" role="status" />
    </div>
  )
}

/**
 * Una tabla. En el teléfono cada fila es una tarjeta, y cada celda lleva el
 * nombre de su columna en `data-l`: salvo la primera, que hace de título, y las
 * tablas de dos columnas, donde se entiende sin él.
 */
function Tabla({ header, rows, contexto }) {
  return (
    <table className="tabla">
      <thead>
        <tr>
          {header.map(({ tokens }, i) => (
            <th key={i} scope="col">
              {pintar(tokens, contexto)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((fila, i) => (
          <tr key={i}>
            {fila.map(({ tokens }, j) => (
              <td key={j} data-l={header.length > 2 && j > 0 ? textoPlano(header[j].tokens) : undefined}>
                {pintar(tokens, contexto)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/**
 * Un título, que enlaza a su propia ancla: la que trae (lib/markdown.js) o la de
 * su texto. Baja un nivel: el `##` de un documento es un h3 de la página.
 */
function Titulo({ depth, text, ancla = idDe(text), tokens, contexto }) {
  const Nivel = `h${depth + 1}`
  const id = `${contexto.seccion}-${ancla}`
  return (
    <Nivel id={id}>
      <a href={`#${id}`}>{pintar(tokens, contexto)}</a>
    </Nivel>
  )
}

function Enlace({ href, tokens, contexto }) {
  const destino = resolverEnlace(href, contexto.seccion, contexto.secciones)
  const Etiqueta = destino.startsWith('#') ? 'a' : EnlaceExterno
  return <Etiqueta href={destino}>{pintar(tokens, contexto)}</Etiqueta>
}

/**
 * Un código en línea, que puede partirse después de un separador: una ruta o una
 * clave larga baja de renglón por donde se lee, y no a mitad de palabra.
 */
function Codigo({ text }) {
  const trozos = text.split(/(?<=[./|_,:])(?=\w)/)
  return (
    <code>
      {trozos.map((trozo, i) => (
        <Fragment key={i}>
          {i > 0 && <wbr />}
          {trozo}
        </Fragment>
      ))}
    </code>
  )
}

/** Cómo se pinta cada token. Los de una lista apretada llegan como `text` con tokens dentro. */
const PINTORES = {
  space: () => null,
  text: ({ text, tokens }, contexto) => (tokens ? pintar(tokens, contexto) : text),
  escape: ({ text }) => text,
  codespan: (token) => <Codigo {...token} />,
  strong: ({ tokens }, contexto) => <strong>{pintar(tokens, contexto)}</strong>,
  em: ({ tokens }, contexto) => <em>{pintar(tokens, contexto)}</em>,
  link: (token, contexto) => <Enlace {...token} contexto={contexto} />,
  heading: (token, contexto) => <Titulo {...token} contexto={contexto} />,
  paragraph: ({ tokens }, contexto) => <p>{pintar(tokens, contexto)}</p>,
  code: (token) => <Bloque {...token} />,
  table: (token, contexto) => <Tabla {...token} contexto={contexto} />,
  list: ({ ordered, items }, contexto) => {
    const Lista = ordered ? 'ol' : 'ul'
    return (
      <Lista>
        {items.map(({ tokens }, i) => (
          <li key={i}>{pintar(tokens, contexto)}</li>
        ))}
      </Lista>
    )
  },
}

function pintar(tokens, contexto) {
  return tokens.map((token, i) => {
    const pintor = PINTORES[token.type]
    if (!pintor) throw new Error(`token de Markdown sin pintor: ${token.type} («${token.raw}»)`)
    return <Fragment key={i}>{pintor(token, contexto)}</Fragment>
  })
}

/**
 * Pinta tokens de `marked` como elementos de React. Nada pasa como HTML crudo, y
 * lo que no sabe pintar es un error al construir. `seccion` es el id de la
 * sección, que va delante de cada ancla, y `secciones` asocia cada archivo con
 * el id de la suya.
 */
export default function Markdown({ tokens, seccion, secciones }) {
  return pintar(tokens, { seccion, secciones })
}
