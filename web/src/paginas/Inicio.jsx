import EnlaceExterno from '../components/EnlaceExterno.jsx'
import Ficha, { simular } from '../components/Ficha.jsx'
import { useIdioma } from '../components/Idioma.jsx'
import Pagina from '../components/Pagina.jsx'
import { VinetaLista, VinetaLotes, VinetaPerfil, VinetaPoblacion, VinetaPregunta } from '../components/Vinetas.jsx'
import { decimal, porcentaje } from '../lib/formato.js'
import { componer, rellenar } from '../lib/frase.js'

// Aquí está lo que es igual en todos los idiomas: cifras, rutas, órdenes y
// citas. Las palabras están en src/idiomas/, en el mismo orden.

/**
 * La foto de Óscar en la portada: un óscar de Pexels, fotografiado sobre negro
 * de estudio, recortado del fondo y girado para que nade horizontal, con margen
 * parejo. Sin su rectángulo negro puede entrar nadando sin tapar nada. Cada ancho
 * va en AVIF y en WebP, con alfa; la procedencia de cada archivo está en su
 * `.json`.
 */
export const FOTO_OSCAR = {
  anchos: [640, 800, 960, 1200, 1440],
  ancho: 1440,
  alto: 820,
  autor: 'Daniel Franco',
  fuente: 'https://www.pexels.com/photo/close-up-of-oscar-fish-15431850/',
}

/** Lo que ocupa la foto: su columna desde 64rem (algo menos de la mitad de la pantalla) y el ancho del texto debajo. */
export const TAMANOS_OSCAR = '(min-width: 64rem) 42vw, calc(100vw - 2.5rem)'

const variantesOscar = (formato) => FOTO_OSCAR.anchos.map((ancho) => `/oscar-${ancho}.${formato} ${ancho}w`).join(', ')

/**
 * Desenlaces de la corrida de ejemplo, de cada 100 llegadas, con su intervalo de
 * p5 a p95, como en el informe. Cifras ilustrativas. `marca` es cómo se dibuja
 * cada persona en la viñeta de la población.
 */
export const DESENLACES = [
  { marca: 'prevista', p50: 47.2, p5: 29.8, p95: 67.8 },
  { marca: 'otra-ruta', p50: 12.8, p5: 4.8, p95: 21.7 },
  { marca: 'otro-objetivo', p50: 3.2, p5: 0.7, p95: 6.2 },
  { marca: 'sin-nada', p50: 36.7, p5: 24.8, p95: 51.1 },
]
export const PERDIDA = { marca: 'perdida', p50: 21.5, p5: 10, p95: 35.4 }

/** Las fricciones del ejemplo, con cuántas llegadas de cada 1.000 se van por cada una. */
export const FRICCIONES = [
  { id: 'R4', evidencia: 'src/planes.html:42', p50: 105.6, p5: 23.9, p95: 205.9 },
  { id: 'R3', evidencia: 'src/index.html:18', p50: 93.5, p5: 35.2, p95: 165.2 },
]

/** La corrida de ejemplo que recorren los pasos, de la pregunta al informe reproducible. */
export const CORRIDA = {
  semilla: '20261203',
  carpeta: 'statfish/2026-12-03-agendar/',
  archivos: ['informe.html', 'informe.md', 'salida/perfiles.csv', 'salida/usuarios.csv', 'manifiesto.json'],
}

/**
 * Los lotes en que la corrida de ejemplo reparte la lectura del código, cada
 * uno con sus archivos y lo que encontró su explorador. Cada hallazgo es
 * `[categoría, archivo:línea]`: lo que dice está en `t.vinetas.lotes.hallazgos`,
 * y describe el producto, no un error.
 */
export const LOTES = [
  {
    id: 'L1',
    archivos: ['src/index.html', 'src/planes.html'],
    hallazgos: [
      ['objetivos', 'src/planes.html:30'],
      ['pantallas', 'src/index.html:18'],
      ['audiencia', 'src/index.html:9'],
    ],
  },
  { id: 'L2', archivos: ['src/app.js'], hallazgos: [['reglas', 'src/app.js:12']] },
  { id: 'L3', archivos: ['src/estilos.css'], hallazgos: [['entorno', 'src/estilos.css:88']] },
]

/** Dónde encontró la búsqueda cada rasgo que le sumó al perfil de ejemplo. */
export const CITAS_PERFIL = ['src/app.js:14', 'src/app.js:12']

/**
 * Lo que mide el render en un celular: los botones de las fricciones R3 y R4,
 * con su selector.
 */
export const RENDER = {
  titulo: 'render/inicio/360x800',
  selectores: ['#cta-agendar-portada', '#cta-agendar-cabecera', '#cta-premium'],
}

/** Las mismas medianas de los desenlaces, en personas enteras de cada 100. */
export const POBLACION = DESENLACES.map(({ marca, p50 }) => ({ marca, personas: Math.round(p50) }))

/** Une cada término con su texto, en su orden: las filas de una viñeta de lista. */
const filas = (terminos, textos) => terminos.map((termino, i) => [termino, textos[i]])

/**
 * La viñeta de cada una de las ocho etapas de una corrida, en el orden de
 * `t.metodo.pasos`. Los descubrimientos son los lotes ya unidos por el motor: un
 * archivo por categoría, como los escribe `statfish descubrimientos`.
 */
export function vinetasDe({ pregunta, lotes, descubrimientos, coherencia, render, carpeta }) {
  const hallazgos = lotes.hallazgos.values()
  const lotesConTexto = LOTES.map((lote) => ({
    ...lote,
    hallazgos: lote.hallazgos.map(([categoria, cita]) => [categoria, hallazgos.next().value, cita]),
  }))
  const categorias = LOTES.flatMap((lote) => lote.hallazgos.map(([categoria]) => `${categoria}.toml`))
  return [
    <VinetaPregunta pregunta={simular(pregunta.texto)} />,
    <VinetaLotes lotes={lotesConTexto} />,
    <VinetaLista titulo="descubrimientos/" filas={filas(categorias, lotes.hallazgos)} pie={descubrimientos.pie} />,
    <VinetaPerfil citas={CITAS_PERFIL} />,
    <VinetaLista titulo="modelo.toml" {...coherencia} />,
    <VinetaLista titulo={RENDER.titulo} filas={filas(RENDER.selectores, render.filas)} pie={render.pie} />,
    <VinetaPoblacion semilla={CORRIDA.semilla} grupos={POBLACION} />,
    <VinetaLista titulo={CORRIDA.carpeta} filas={filas(CORRIDA.archivos, carpeta.archivos)} pie={carpeta.pie} />,
  ]
}

/** El p50 y el p5 a p95 de una cifra, escritos en el idioma de la página. */
const cifras = ({ p50, p5, p95 }, lang) => ({ p50: decimal(p50, lang), p5: decimal(p5, lang), p95: decimal(p95, lang) })

/**
 * Una fila del gráfico. `--mediana` es la posición de la mediana dentro de la
 * banda: desde ahí se abre la banda al entrar en pantalla (lib/revelar.js).
 */
function Desenlace({ marca, p50, p5, p95 }) {
  const { t, lang } = useIdioma()
  const banda = {
    left: porcentaje(p5),
    width: porcentaje(p95 - p5),
    '--mediana': porcentaje(((p50 - p5) / (p95 - p5)) * 100),
  }
  return (
    <li className={marca === 'perdida' ? marca : undefined}>
      <span className="desenlace-nombre">{t.informe.desenlaces[marca]}</span>
      <span className="desenlace-valor">{decimal(p50, lang)}</span>
      <span className="regla" role="img" aria-label={rellenar(t.informe.intervalo, cifras({ p50, p5, p95 }, lang))}>
        <span className="banda" style={banda} />
        <span className="punto" style={{ left: porcentaje(p50) }} />
      </span>
    </li>
  )
}

/**
 * La portada es un recorrido, como el de PonleNota: cada tramo con `data-guia`
 * es una idea, y casi todos son una pantalla que centra su contenido en el alto
 * visible (`.pantalla`). «Cómo funciona» es un tramo largo: sus pasos son un
 * mazo de tarjetas que se apilan al bajar, cada una con su `--i`. El botón
 * «siguiente» (lib/guia.js) lleva de un tramo al que sigue.
 */
export default function Inicio() {
  const { t, lang } = useIdioma()
  const { portada, metodo, informe, comparacion, preguntas } = t
  const vinetas = vinetasDe(t.vinetas)
  return (
    <Pagina>
      <section className="portada pantalla" id="inicio" data-guia={portada.guia}>
        <h1>{portada.titulo}</h1>
        <p className="bajada">{portada.bajada}</p>
        <figure className="lamina">
          <picture className="lamina-foto">
            <source type="image/avif" srcSet={variantesOscar('avif')} sizes={TAMANOS_OSCAR} />
            <img
              src="/oscar-960.webp"
              srcSet={variantesOscar('webp')}
              sizes={TAMANOS_OSCAR}
              width={FOTO_OSCAR.ancho}
              height={FOTO_OSCAR.alto}
              alt={portada.alt}
              fetchPriority="high"
            />
          </picture>
          <figcaption>
            {componer(portada.epigrafe, {
              especie: <i key="especie">Astronotus ocellatus</i>,
              autor: (
                <EnlaceExterno key="autor" href={FOTO_OSCAR.fuente}>
                  {FOTO_OSCAR.autor}
                </EnlaceExterno>
              ),
            })}
          </figcaption>
        </figure>
      </section>

      <section
        className="instalar pantalla"
        id="instalar"
        data-guia={t.navegacion.instalar}
        aria-labelledby="ficha-instalar-titulo"
      >
        <Ficha id="ficha-instalar" />
        <ul className="cifras">
          {t.cifras.map(([cifra, texto]) => (
            <li key={cifra}>
              <strong>{cifra}</strong> {texto}
            </li>
          ))}
        </ul>
      </section>

      <section className="seccion metodo" id="metodo" data-guia={metodo.titulo} aria-labelledby="metodo-titulo">
        <h2 id="metodo-titulo">{metodo.titulo}</h2>
        <p className="entrada">{metodo.entrada}</p>
        <ol className="pasos" style={{ '--pasos': metodo.pasos.length }}>
          {metodo.pasos.map(({ quien, titulo, texto, detalle }, i) => (
            <li key={titulo} style={{ '--i': i }}>
              <details className="paso-texto" data-desplegable="" open>
                <summary>
                  <span className="paso-quien">{quien}</span>
                  <h3>{titulo}</h3>
                </summary>
                <p>{texto}</p>
                <p className="detalle">{detalle}</p>
              </details>
              {vinetas[i]}
            </li>
          ))}
        </ol>
        <p className="nota">
          {componer(metodo.nota, { calibrar: <code key="calibrar">/statfish:calibrar</code> })}
        </p>
      </section>

      <section
        className="seccion informe pantalla"
        id="informe"
        data-guia={informe.guia}
        aria-labelledby="informe-titulo"
      >
        <h2 id="informe-titulo">{informe.titulo}</h2>
        <p className="entrada">{informe.entrada}</p>
        <figure className="grafico" data-escena="">
          <h3>{rellenar(informe.grafico, cifras(DESENLACES[0], lang))}</h3>
          <p className="grafico-guia">{informe.leyenda}</p>
          <ol className="desenlaces">
            {[...DESENLACES, PERDIDA].map((desenlace) => (
              <Desenlace key={desenlace.marca} {...desenlace} />
            ))}
          </ol>
          <div className="eje" aria-hidden="true">
            <span className="eje-marcas">
              <span>0</span>
              <span>50</span>
              <span>100</span>
            </span>
          </div>
        </figure>
        <div className="fricciones">
          <h3>{informe.fricciones}</h3>
          <ul>
            {FRICCIONES.map(({ id, evidencia, ...cifra }) => (
              <li key={id}>
                <span className="friccion-id">{id}</span>
                <p>{informe.textosFricciones[id]}</p>
                <p className="friccion-dato">
                  <code>{evidencia}</code> {rellenar(informe.friccion, cifras(cifra, lang))}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="seccion destacada pantalla"
        id="enjambre"
        data-guia={comparacion.guia}
        aria-labelledby="enjambre-titulo"
      >
        <h2 id="enjambre-titulo">{comparacion.titulo}</h2>
        <p className="entrada">{comparacion.entrada}</p>
        <table className="comparacion">
          <thead>
            <tr>
              {comparacion.columnas.map((columna) => (
                <th key={columna} scope="col">
                  {columna}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparacion.filas.map(([aspecto, enjambre, statfish]) => (
              <tr key={aspecto}>
                <th scope="row">{aspecto}</th>
                <td>{enjambre}</td>
                <td>{statfish}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="nota">{comparacion.nota}</p>
      </section>

      <section
        className="seccion pantalla"
        id="preguntas"
        data-guia={preguntas.titulo}
        aria-labelledby="preguntas-titulo"
      >
        <h2 id="preguntas-titulo">{preguntas.titulo}</h2>
        <div className="preguntas">
          {preguntas.lista.map(([pregunta, respuesta]) => (
            <details key={pregunta} data-desplegable="" open>
              <summary>
                <h3>{pregunta}</h3>
              </summary>
              <p>{respuesta}</p>
            </details>
          ))}
        </div>
      </section>

      <a className="siguiente" href="#instalar" hidden>
        <span className="siguiente-texto">{t.navegacion.instalar}</span>
      </a>
    </Pagina>
  )
}
