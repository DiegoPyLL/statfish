import Ficha from '../components/Ficha.jsx'
import Pagina from '../components/Pagina.jsx'
import { VinetaCodigo, VinetaInforme, VinetaPoblacion, VinetaPregunta } from '../components/Vinetas.jsx'
import { decimal, porcentaje } from '../lib/formato.js'

/** La comparación con un enjambre, según el análisis de viabilidad del proyecto. */
export const COMPARACION = [
  ['Quién decide cada paso', 'Un agente de lenguaje por persona, en cada ronda', 'Una cadena de uso sorteada con semilla; el agente solo lee el código'],
  ['El costo crece con', 'Personas por rondas', 'El tamaño del código; la población cuesta 0 tokens'],
  ['Dos corridas con lo mismo', 'Dan resultados distintos', 'Dan los mismos bytes'],
  ['Probabilidades', 'No las declara', 'Explícitas, con su intervalo'],
  ['De dónde sale un hallazgo', 'De las respuestas de los agentes', 'De una línea del código, con archivo:línea'],
  ['Interacción entre usuarios', 'Sí: opinión y contagio', 'No; queda fuera de alcance'],
]

/**
 * La foto de Óscar en la portada: un óscar de Pexels sobre negro de estudio,
 * recortado con margen parejo y con el casi negro aplastado a #000, así se funde
 * con la página. Cada ancho va en AVIF y en WebP; la procedencia de cada
 * archivo está en su `.json`.
 */
export const FOTO_OSCAR = {
  anchos: [640, 800, 960, 1200, 1440],
  ancho: 1440,
  alto: 857,
  alt: 'Óscar, un pez óscar de cuerpo perla con jaspeado naranja y manchas negras, de perfil sobre fondo negro',
  autor: 'Daniel Franco',
  fuente: 'https://www.pexels.com/photo/close-up-of-oscar-fish-15431850/',
}

/** Lo que ocupa la foto: su columna desde 64rem (algo menos de la mitad de la pantalla) y el ancho del texto debajo. */
export const TAMANOS_OSCAR = '(min-width: 64rem) 42vw, calc(100vw - 2.5rem)'

const variantesOscar = (formato) => FOTO_OSCAR.anchos.map((ancho) => `/oscar-${ancho}.${formato} ${ancho}w`).join(', ')

/**
 * Las tres cifras bajo la ficha. Cada una resume una frase que la página ya
 * dice: el paso 3 (población a 0 tokens), la entrada de la comparación (un solo
 * agente) y el paso 4 (misma semilla, mismos bytes).
 */
export const CIFRAS = [
  ['40.000', 'personas cuestan 0 tokens'],
  ['1 agente', 'lee el código; el motor sortea'],
  ['Mismos bytes', 'con la misma semilla'],
]

/**
 * Desenlaces de la corrida de ejemplo, de cada 100 llegadas. Cifras
 * ilustrativas. `marca` es cómo se dibuja cada persona en la viñeta de la
 * población.
 */
export const DESENLACES = [
  { nombre: 'Logra por la ruta prevista', marca: 'prevista', p50: 47.2, p10: 29.8, p90: 67.8 },
  { nombre: 'Logra por otra ruta', marca: 'otra-ruta', p50: 12.8, p10: 6.1, p90: 21.4 },
  { nombre: 'Termina en otro objetivo', marca: 'otro-objetivo', p50: 3.2, p10: 1, p90: 7.5 },
  { nombre: 'Se va sin nada', marca: 'sin-nada', p50: 36.7, p10: 20.4, p90: 55.3 },
]
export const PERDIDA = { nombre: 'Se pierde por el código', p50: 21.5, p10: 10, p90: 35.4 }

export const FRICCIONES = [
  {
    id: 'R4',
    texto: 'Los botones de los planes tienen poco contraste.',
    evidencia: 'src/planes.html:42',
    cifra: '105,6 de cada 1.000 llegadas se van (de 61,2 a 158,4)',
  },
  {
    id: 'R3',
    texto: 'Bajo 768 px, el botón de agendar queda dentro del menú colapsado.',
    evidencia: 'src/index.html:18',
    cifra: '93,5 de cada 1.000 llegadas se van (de 48,7 a 141,0)',
  },
]

/** La corrida de ejemplo que recorren los pasos, de la pregunta al informe reproducible. */
export const CORRIDA = {
  pregunta: '/statfish:simular "¿Quién no logra agendar?"',
  semilla: '20261203',
  carpeta: 'statfish/2026-12-03-agendar/',
  archivos: [
    ['informe.html', 'el informe, para leer'],
    ['informe.md', 'el mismo, en Markdown'],
    ['salida/perfiles.csv', 'un perfil por fila'],
    ['salida/usuarios.csv', 'una persona por fila'],
    ['manifiesto.json', 'la huella de cada archivo'],
  ],
  reproducida: 'statfish reproducir: 31 de 31 archivos iguales byte a byte.',
}

/**
 * Las líneas del archivo de la fricción R3 alrededor de su línea, como
 * `[sangría, texto]`. Código ilustrativo del sitio de ejemplo.
 */
export const CODIGO = {
  friccion: FRICCIONES.find(({ id }) => id === 'R3'),
  desde: 15,
  lineas: [
    [0, '<nav class="menu">'],
    [2, '<button>Menú</button>'],
    [2, '<div class="colapsable">'],
    [4, '<a href="/agendar">Agendar</a>'],
    [2, '</div>'],
  ],
}

/** Las mismas medianas de los desenlaces, en personas enteras de cada 100. */
export const POBLACION = DESENLACES.map(({ nombre, marca, p50 }) => ({ nombre, marca, personas: Math.round(p50) }))

/**
 * Los cuatro pasos de una corrida, en orden y en palabras simples, cada uno con
 * quién lo hace y su viñeta. `detalle` guarda lo técnico aparte, para quien
 * quiera saber cómo funciona por dentro.
 */
export const PASOS = [
  {
    quien: 'Tú, en Claude Code',
    titulo: 'Le haces una pregunta',
    texto: 'Dentro de tu repositorio escribes lo que quieres saber. No necesitas datos de tus usuarios.',
    vineta: <VinetaPregunta pregunta={CORRIDA.pregunta} />,
  },
  {
    quien: 'Claude Code lee',
    titulo: 'Lee tu código',
    texto:
      'Recorre el repositorio por lotes y anota pantallas, objetivos y reglas. Cada fricción llega con su archivo:línea.',
    detalle: 'Si el sitio corre, el render mide qué se ve en cada tamaño de pantalla.',
    vineta: <VinetaCodigo {...CODIGO} />,
  },
  {
    quien: 'El motor sortea, sin LLM',
    titulo: 'Simula a miles de personas',
    texto:
      'Un motor en Python arma perfiles y caminos y sortea la población con una semilla. 40.000 personas cuestan 0 tokens.',
    detalle: 'Por dentro: una red bayesiana de perfiles, P(perfil), y una cadena de Markov de uso, P(flujo | perfil).',
    vineta: <VinetaPoblacion semilla={CORRIDA.semilla} grupos={POBLACION} />,
  },
  {
    quien: 'El motor escribe, sin red',
    titulo: 'Te entrega el informe',
    texto:
      'Queda en tu repositorio, en HTML y Markdown, con dos planillas y un manifiesto. La misma semilla da los mismos bytes.',
    detalle: 'statfish reproducir recalcula la corrida sin Claude Code ni ningún LLM.',
    vineta: <VinetaInforme {...CORRIDA} />,
  },
]

export const PREGUNTAS = [
  [
    '¿Necesito datos de mis usuarios?',
    'No. Statfish parte de priors con rango y de anclas públicas, como la distribución de pantallas por dispositivo. Si tienes conteos reales, /statfish:calibrar los incorpora sin datos personales.',
  ],
  [
    '¿Mi código sale de mi máquina?',
    'Lo lee Claude Code, igual que en cualquier otra tarea de tu sesión. El motor que sortea y calcula corre en tu máquina, en Python y sin red.',
  ],
  [
    '¿Las cifras son un pronóstico?',
    'No. Son priors con intervalo, calculados desde el código. Sirven para ordenar las fricciones y comparar arreglos, no para predecir ventas.',
  ],
  [
    '¿Qué no hace?',
    'No simula interacción entre usuarios, como opiniones o contagio. Para eso sirve un enjambre, y la población de Statfish puede ser su semilla.',
  ],
  [
    '¿Qué necesito para correrlo?',
    'Claude Code con plugins y Python 3.11 o más. El render de pantallas es opcional: usa Node 18 o más con Playwright, y el skill pide confirmación antes de instalarlo.',
  ],
]

/**
 * Una fila del gráfico. `--mediana` es la posición de la mediana dentro de la
 * banda: desde ahí se abre la banda al entrar en pantalla (lib/revelar.js).
 */
function Desenlace({ nombre, p50, p10, p90, perdida = false }) {
  const banda = {
    left: porcentaje(p10),
    width: porcentaje(p90 - p10),
    '--mediana': porcentaje(((p50 - p10) / (p90 - p10)) * 100),
  }
  return (
    <li className={perdida ? 'perdida' : undefined}>
      <span className="desenlace-nombre">{nombre}</span>
      <span className="desenlace-valor">{decimal(p50)}</span>
      <span className="regla" role="img" aria-label={`${decimal(p50)}, de ${decimal(p10)} a ${decimal(p90)}`}>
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
  return (
    <Pagina>
      <section className="portada pantalla" id="inicio" data-guia="Inicio">
        <h1>Simula miles de usuarios desde tu código, en una tanda.</h1>
        <p className="bajada">
          Un plugin de Claude Code que lee tu repositorio y simula a miles de personas usando tu producto: quién no
          logra qué, en qué paso y por qué, con la línea de código que lo causa.
        </p>
        <figure className="lamina">
          <picture className="lamina-foto">
            <source type="image/avif" srcSet={variantesOscar('avif')} sizes={TAMANOS_OSCAR} />
            <img
              src="/oscar-960.webp"
              srcSet={variantesOscar('webp')}
              sizes={TAMANOS_OSCAR}
              width={FOTO_OSCAR.ancho}
              height={FOTO_OSCAR.alto}
              alt={FOTO_OSCAR.alt}
              fetchPriority="high"
            />
          </picture>
          <figcaption>
            Óscar (<i>Astronotus ocellatus</i>), investigador de Statfish · Foto:{' '}
            <a href={FOTO_OSCAR.fuente}>{FOTO_OSCAR.autor}</a>, Pexels
          </figcaption>
        </figure>
      </section>

      <section
        className="instalar pantalla"
        id="instalar"
        data-guia="Instalar"
        aria-labelledby="ficha-instalar-titulo"
      >
        <Ficha id="ficha-instalar" />
        <ul className="cifras">
          {CIFRAS.map(([cifra, texto]) => (
            <li key={cifra}>
              <strong>{cifra}</strong> {texto}
            </li>
          ))}
        </ul>
      </section>

      <section className="seccion metodo" id="metodo" data-guia="Cómo funciona" aria-labelledby="metodo-titulo">
        <h2 id="metodo-titulo">Cómo funciona</h2>
        <p className="entrada">
          Una corrida tiene ocho etapas; resumidas, son cuatro. El modelo de lenguaje solo lee el código: el sorteo y
          las cifras son del motor.
        </p>
        <ol className="pasos">
          {PASOS.map(({ quien, titulo, texto, detalle, vineta }, i) => (
            <li key={titulo} style={{ '--i': i }}>
              <div className="paso-texto">
                <p className="paso-quien">{quien}</p>
                <h3>{titulo}</h3>
                <p>{texto}</p>
                {detalle && <p className="detalle">{detalle}</p>}
              </div>
              {vineta}
            </li>
          ))}
        </ol>
      </section>

      <section
        className="seccion informe pantalla"
        id="informe"
        data-guia="El informe"
        aria-labelledby="informe-titulo"
      >
        <h2 id="informe-titulo">Lo que trae el informe</h2>
        <p className="entrada">
          Una corrida de ejemplo sobre Taller Brisa, un sitio de prueba. Las cifras son ilustrativas y no vienen de un
          caso real. El informe dice cuántos logran su objetivo, cuántos se pierden por el código y qué fricción pesa
          más.
        </p>
        <figure className="grafico" data-escena="">
          <h3>En el ejemplo, 47,2 de cada 100 logran su objetivo por la ruta prevista (de 29,8 a 67,8)</h3>
          <p className="grafico-guia">
            De cada 100 personas que llegan. El punto es el valor más probable (la mediana); la banda, el rango probable
            (de p10 a p90).
          </p>
          <ol className="desenlaces">
            {DESENLACES.map((desenlace) => (
              <Desenlace key={desenlace.nombre} {...desenlace} />
            ))}
            <Desenlace {...PERDIDA} perdida />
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
          <h3>Las fricciones que más pesan</h3>
          <ul>
            {FRICCIONES.map(({ id, texto, evidencia, cifra }) => (
              <li key={id}>
                <span className="friccion-id">{id}</span>
                <p>{texto}</p>
                <p className="friccion-dato">
                  <code>{evidencia}</code> {cifra}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="seccion destacada pantalla"
        id="enjambre"
        data-guia="La comparación"
        aria-labelledby="enjambre-titulo"
      >
        <h2 id="enjambre-titulo">¿Por qué no un enjambre de agentes?</h2>
        <p className="entrada">
          Simuladores como MiroFish le dan un agente de lenguaje a cada persona y lo hacen decidir en cada ronda.
          Statfish usa un solo agente para leer el código y deja el sorteo a un motor determinista.
        </p>
        <table className="comparacion">
          <thead>
            <tr>
              <th scope="col">Aspecto</th>
              <th scope="col">Enjambre de agentes</th>
              <th scope="col">Statfish</th>
            </tr>
          </thead>
          <tbody>
            {COMPARACION.map(([aspecto, enjambre, statfish]) => (
              <tr key={aspecto}>
                <th scope="row">{aspecto}</th>
                <td data-l="Enjambre de agentes">{enjambre}</td>
                <td data-l="Statfish">{statfish}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="nota">
          Con Claude Sonnet 5.5, el análisis de viabilidad del proyecto estima unos US$ 52 para un enjambre de 100
          agentes durante 40 rondas, y unos US$ 2,8 para una corrida de Statfish sobre un repositorio mediano. Son
          estimaciones, no mediciones.
        </p>
      </section>

      <section className="seccion pantalla" id="preguntas" data-guia="Preguntas" aria-labelledby="preguntas-titulo">
        <h2 id="preguntas-titulo">Preguntas</h2>
        <dl className="preguntas">
          {PREGUNTAS.map(([pregunta, respuesta]) => (
            <div key={pregunta}>
              <dt>{pregunta}</dt>
              <dd>{respuesta}</dd>
            </div>
          ))}
        </dl>
      </section>

      <a className="siguiente" href="#instalar" hidden>
        <span className="siguiente-texto">Instalar</span>
      </a>
    </Pagina>
  )
}
