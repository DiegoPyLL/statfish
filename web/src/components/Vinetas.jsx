import { componer, rellenar } from '../lib/frase.js'
import { useIdioma } from './Idioma.jsx'

/**
 * Las viñetas de «Cómo funciona»: un dibujo por etapa de lo que pasa en la
 * corrida de ejemplo. Son tarjetas como la ficha (cabeza y pie) y cada una
 * recibe lo que muestra, para no repetir cifras de la página. Cada una es una
 * escena (`data-escena`, lib/revelar.js): la primera vez que se ve, cuenta su
 * paso con su propio tiempo.
 */

/**
 * La pregunta, escrita en Claude Code, y lo que pasa justo después: el motor
 * mide el repositorio. `--letras` es su largo: la escena la teclea de a una
 * letra.
 */
export function VinetaPregunta({ pregunta }) {
  const { lugar, sigue } = useIdioma().t.vinetas.pregunta
  return (
    <figure className="ficha vineta" data-escena="">
      <figcaption className="ficha-cabeza">
        <span>Claude Code</span>
        <span>{lugar}</span>
      </figcaption>
      <div className="vineta-cuerpo">
        <p className="prompt">
          <code style={{ '--letras': pregunta.length }}>{pregunta}</code>
        </p>
        <p className="vineta-sigue">{componer(sigue, { orden: <code key="orden">statfish contexto</code> })}</p>
      </div>
    </figure>
  )
}

/**
 * Los lotes en que se reparte la lectura del código, uno por explorador y todos
 * a la vez: cada carril dice qué archivos lee y debajo trae lo que encontró,
 * cada hallazgo con su categoría, lo que dice y su `archivo:línea`.
 */
export function VinetaLotes({ lotes }) {
  const { modo, pie } = useIdioma().t.vinetas.lotes
  return (
    <figure className="ficha vineta" data-escena="">
      <figcaption className="ficha-cabeza">
        <code>descubrimientos/lotes/</code>
        <span>{modo}</span>
      </figcaption>
      <ol className="lotes">
        {lotes.map(({ id, archivos, hallazgos }) => (
          <li key={id}>
            <p className="lote-cabeza">
              <span className="lote-id">{id}</span> <code>{archivos.join(', ')}</code>
            </p>
            <dl className="hallazgos">
              {hallazgos.map(([categoria, texto, cita]) => (
                <div key={categoria}>
                  <dt>{categoria}</dt>
                  <dd>{texto}</dd>
                  <dd>
                    <code>{cita}</code>
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ol>
      <p className="ficha-pie">{pie}</p>
    </figure>
  )
}

/**
 * Cien personas de la población, cada una dibujada con su desenlace. Los
 * puntos son decorativos: la leyenda dice lo mismo en texto.
 */
export function VinetaPoblacion({ semilla, grupos }) {
  const { t } = useIdioma()
  const textos = t.vinetas.poblacion
  const personas = grupos.flatMap(({ marca, personas }) => Array(personas).fill(marca))
  return (
    <figure className="ficha vineta" data-escena="">
      <figcaption className="ficha-cabeza">
        <span>{rellenar(textos.titulo, { n: personas.length })}</span>
        <span>{rellenar(textos.semilla, { semilla })}</span>
      </figcaption>
      <div className="vineta-cuerpo poblacion">
        <div className="personas" aria-hidden="true">
          {personas.map((marca, i) => (
            <span key={i} className={`persona ${marca}`} />
          ))}
        </div>
        <ul className="leyenda">
          {grupos.map(({ marca, personas }) => (
            <li key={marca}>
              <span className={`persona ${marca}`} />
              <span className="leyenda-cifra">{personas}</span> {t.informe.desenlaces[marca]}
            </li>
          ))}
        </ul>
      </div>
      <p className="ficha-pie">{textos.pie}</p>
    </figure>
  )
}

/**
 * La ficha de un perfil: la base de rasgos que tiene todo perfil, en su
 * combinación más común, y aparte los que sumó la búsqueda en el código, cada
 * uno con la cita que lo respalda. Cada rasgo es `[nombre, valor]`; `citas` trae
 * el `archivo:línea` de los sumados, en su orden.
 */
export function VinetaPerfil({ citas }) {
  const { t } = useIdioma()
  const { nombre, base, rasgos, sumados, rasgosSumados } = t.vinetas.perfil
  return (
    <figure className="ficha vineta" data-escena="">
      <figcaption className="ficha-cabeza">
        <span>{nombre}</span>
        <span>{t.vinetas.ejemplo}</span>
      </figcaption>
      <div className="vineta-cuerpo">
        <p className="rasgos-titulo">{rellenar(base, { n: rasgos.length })}</p>
        <dl className="rasgos">
          {rasgos.map(([rasgo, valor]) => (
            <div key={rasgo}>
              <dt>{rasgo}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
        <p className="rasgos-titulo">{sumados}</p>
        <dl className="rasgos sumados">
          {rasgosSumados.map(([rasgo, valor], i) => (
            <div key={rasgo}>
              <dt>{rasgo}</dt>
              <dd>
                {valor} <code>{citas[i]}</code>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </figure>
  )
}

/**
 * Una lista de lo que deja o revisa una etapa, con su título en monoespaciada:
 * cada fila es `[término, lo que dice]`, y el pie, el cierre de la etapa. Sirve
 * para los descubrimientos, la coherencia, el render y la carpeta del informe.
 */
export function VinetaLista({ titulo, filas, pie }) {
  const { ejemplo } = useIdioma().t.vinetas
  return (
    <figure className="ficha vineta" data-escena="">
      <figcaption className="ficha-cabeza">
        <code>{titulo}</code>
        <span>{ejemplo}</span>
      </figcaption>
      <dl className="vineta-lista">
        {filas.map(([termino, texto]) => (
          <div key={termino}>
            <dt>
              <code>{termino}</code>
            </dt>
            <dd>{texto}</dd>
          </div>
        ))}
      </dl>
      <p className="ficha-pie">{pie}</p>
    </figure>
  )
}
