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
  return (
    <figure className="ficha vineta" data-escena="">
      <figcaption className="ficha-cabeza">
        <span>Claude Code</span>
        <span>tu repositorio</span>
      </figcaption>
      <div className="vineta-cuerpo">
        <p className="prompt">
          <code style={{ '--letras': pregunta.length }}>{pregunta}</code>
        </p>
        <p className="vineta-sigue">
          <code>statfish contexto</code> mide el repositorio y reparte su lectura en lotes
        </p>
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
  return (
    <figure className="ficha vineta" data-escena="">
      <figcaption className="ficha-cabeza">
        <code>descubrimientos/lotes/</code>
        <span>en paralelo</span>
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
      <p className="ficha-pie">Cada hallazgo describe tu producto, con la línea que lo prueba.</p>
    </figure>
  )
}

/**
 * Cien personas de la población, cada una dibujada con su desenlace. Los
 * puntos son decorativos: la leyenda dice lo mismo en texto.
 */
export function VinetaPoblacion({ semilla, grupos }) {
  const personas = grupos.flatMap(({ marca, personas }) => Array(personas).fill(marca))
  return (
    <figure className="ficha vineta" data-escena="">
      <figcaption className="ficha-cabeza">
        <span>{`De cada ${personas.length} personas`}</span>
        <span>{`semilla ${semilla}`}</span>
      </figcaption>
      <div className="vineta-cuerpo poblacion">
        <div className="personas" aria-hidden="true">
          {personas.map((marca, i) => (
            <span key={i} className={`persona ${marca}`} />
          ))}
        </div>
        <ul className="leyenda">
          {grupos.map(({ nombre, marca, personas }) => (
            <li key={marca}>
              <span className={`persona ${marca}`} />
              <span className="leyenda-cifra">{personas}</span> {nombre}
            </li>
          ))}
        </ul>
      </div>
      <p className="ficha-pie">Son medianas del ejemplo. Los rangos están en el informe.</p>
    </figure>
  )
}

/**
 * La ficha de un perfil: la base de rasgos que tiene todo perfil, en su
 * combinación más común, y aparte los que sumó la búsqueda en el código, cada
 * uno con la cita que lo respalda. Cada rasgo es `[nombre, valor]`; los sumados
 * llevan además su `archivo:línea`.
 */
export function VinetaPerfil({ nombre, base, sumados }) {
  return (
    <figure className="ficha vineta" data-escena="">
      <figcaption className="ficha-cabeza">
        <span>{nombre}</span>
        <span>ejemplo</span>
      </figcaption>
      <div className="vineta-cuerpo">
        <p className="rasgos-titulo">{`La base: ${base.length} rasgos, en su combinación más común`}</p>
        <dl className="rasgos">
          {base.map(([rasgo, valor]) => (
            <div key={rasgo}>
              <dt>{rasgo}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
        <p className="rasgos-titulo">Lo que sumó la búsqueda en tu código</p>
        <dl className="rasgos sumados">
          {sumados.map(([rasgo, valor, cita]) => (
            <div key={rasgo}>
              <dt>{rasgo}</dt>
              <dd>
                {valor} <code>{cita}</code>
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
  return (
    <figure className="ficha vineta" data-escena="">
      <figcaption className="ficha-cabeza">
        <code>{titulo}</code>
        <span>ejemplo</span>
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
