/**
 * Las viñetas de «Cómo funciona»: un dibujo por paso de lo que pasa en la
 * corrida de ejemplo. Son tarjetas como la ficha (cabeza y pie) y cada una
 * recibe lo que muestra, para no repetir cifras de la página. Cada una es una
 * escena (`data-escena`, lib/revelar.js): la primera vez que se ve, cuenta su
 * paso con su propio tiempo.
 */

/**
 * La pregunta, escrita en Claude Code, y lo que pasa justo después. `--letras`
 * es su largo: la escena la teclea de a una letra.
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
          <code>statfish:explorador</code> empieza a leer el repositorio
        </p>
      </div>
    </figure>
  )
}

/**
 * Unas líneas del archivo de una fricción, numeradas desde `desde`, con la de
 * su `archivo:línea` subrayada y el hallazgo al pie. Cada línea es
 * `[sangría, texto]`: la sangría va como relleno, así el subrayado cubre solo
 * el código.
 */
export function VinetaCodigo({ friccion, desde, lineas }) {
  const [archivo, linea] = friccion.evidencia.split(':')
  return (
    <figure className="ficha vineta" data-escena="">
      <figcaption className="ficha-cabeza">
        <code>{archivo}</code>
        <span>ejemplo</span>
      </figcaption>
      <ol className="codigo">
        {lineas.map(([sangria, texto], i) => {
          const numero = desde + i
          return (
            <li key={numero} className={String(numero) === linea ? 'marcada' : undefined}>
              <span className="codigo-numero">{numero}</span>
              <code style={{ paddingLeft: `${sangria}ch` }}>{texto}</code>
            </li>
          )
        })}
      </ol>
      <p className="ficha-pie">
        <span className="friccion-id">{`${friccion.id} · ${friccion.evidencia}`}</span> {friccion.texto}
      </p>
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
      <p className="ficha-pie">Las medianas del ejemplo; sus rangos están en el informe.</p>
    </figure>
  )
}

/** La carpeta que deja la corrida, con lo que trae cada archivo y el resultado de reproducirla. */
export function VinetaInforme({ carpeta, archivos, reproducida }) {
  return (
    <figure className="ficha vineta" data-escena="">
      <figcaption className="ficha-cabeza">
        <code>{carpeta}</code>
        <span>ejemplo</span>
      </figcaption>
      <dl className="archivos">
        {archivos.map(([archivo, contenido]) => (
          <div key={archivo}>
            <dt>
              <code>{archivo}</code>
            </dt>
            <dd>{contenido}</dd>
          </div>
        ))}
      </dl>
      <p className="ficha-pie">{reproducida}</p>
    </figure>
  )
}
