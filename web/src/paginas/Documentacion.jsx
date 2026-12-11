import { useIdioma } from '../components/Idioma.jsx'
import Markdown from '../components/Markdown.jsx'
import Pagina from '../components/Pagina.jsx'
import { GRUPOS, markdownEn } from '../documentacion/secciones.js'
import { leerDocumento } from '../lib/markdown.js'

/** Desde cuántos apartados una sección abre con su propio índice. */
export const APARTADOS_CON_INDICE = 5

/** Qué sección tiene cada archivo: con esto, un enlace entre documentos pasa a ser un ancla. */
export const SECCIONES = Object.fromEntries(
  GRUPOS.flatMap(({ secciones }) => secciones).map(({ archivo, id }) => [archivo, id]),
)

/** Una sección: su título, que enlaza a su ancla, el índice de sus apartados si son muchos y su cuerpo. */
function Seccion({ seccion }) {
  const { id, markdown: original, omitir } = seccion
  const { titulo, cuerpo } = leerDocumento(markdownEn(useIdioma().codigo, seccion), { omitir, original })
  const apartados = cuerpo.filter(({ type, depth }) => type === 'heading' && depth === 2)
  return (
    <section className="doc-seccion" id={id}>
      <h2>
        <a href={`#${id}`}>
          <Markdown tokens={titulo} seccion={id} secciones={SECCIONES} />
        </a>
      </h2>
      {apartados.length >= APARTADOS_CON_INDICE && (
        <ul className="apartados">
          {apartados.map(({ ancla, tokens }) => (
            <li key={ancla}>
              <a href={`#${id}-${ancla}`}>
                <Markdown tokens={tokens} seccion={id} secciones={SECCIONES} />
              </a>
            </li>
          ))}
        </ul>
      )}
      <Markdown tokens={cuerpo} seccion={id} secciones={SECCIONES} />
    </section>
  )
}

/**
 * Toda la documentación en una sola página: se busca con Ctrl+F y cada título
 * tiene su ancla. El índice va a la izquierda y queda a la vista desde 64rem.
 * Debajo va arriba, y el botón «Índice» acompaña la lectura para volver a él.
 */
export default function Documentacion() {
  const { titulo, bajada, indice, nombreIndice, grupos, secciones: nombres } = useIdioma().t.documentacion
  return (
    <Pagina>
      <div className="documentacion">
        <div className="doc-portada">
          <h1>{titulo}</h1>
          <p className="bajada">{bajada}</p>
        </div>
        <nav className="indice" id="indice" aria-label={nombreIndice}>
          {GRUPOS.map(({ id, secciones }) => (
            <div key={id}>
              <p id={`grupo-${id}`}>{grupos[id]}</p>
              <ul aria-labelledby={`grupo-${id}`}>
                {secciones.map((seccion) => (
                  <li key={seccion.id}>
                    <a href={`#${seccion.id}`}>{nombres[seccion.id]}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="doc-cuerpo">
          {GRUPOS.flatMap(({ secciones }) => secciones).map((seccion) => (
            <Seccion key={seccion.id} seccion={seccion} />
          ))}
          <a className="al-indice" href="#indice">
            {indice}
          </a>
        </div>
      </div>
    </Pagina>
  )
}
