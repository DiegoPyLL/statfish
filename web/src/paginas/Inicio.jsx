import Ficha from '../components/Ficha.jsx'
import Pagina from '../components/Pagina.jsx'
import { decimal, porcentaje } from '../lib/formato.js'

/** La clave de la lámina: cada marcador, dónde va sobre la foto y qué dice. */
export const CLAVE = [
  { parte: 'Ojo', x: '83.6%', y: '35.2%', texto: 'Lee el código una vez. Cada fricción llega con su archivo:línea.' },
  { parte: 'Jaspeado', x: '45.1%', y: '53%', texto: 'Sortea a toda la población en una tanda: 40.000 personas cuestan 0 tokens.' },
  { parte: 'Aleta caudal', x: '16.2%', y: '53%', texto: 'Misma semilla, mismos bytes: statfish reproducir recalcula sin ningún LLM.' },
]

/** La comparación con un enjambre, según el análisis de viabilidad del proyecto. */
export const COMPARACION = [
  ['Quién decide cada paso', 'Un agente de lenguaje por persona, en cada ronda', 'Una cadena de uso sorteada con semilla; el agente solo lee el código'],
  ['El costo crece con', 'Personas por rondas', 'El tamaño del código; la población cuesta 0 tokens'],
  ['Dos corridas con lo mismo', 'Dan resultados distintos', 'Dan los mismos bytes'],
  ['Probabilidades', 'No las declara', 'Explícitas, con su intervalo'],
  ['De dónde sale un hallazgo', 'De las respuestas de los agentes', 'De una línea del código, con archivo:línea'],
  ['Interacción entre usuarios', 'Sí: opinión y contagio', 'No; queda fuera de alcance'],
]

export const PASOS = [
  {
    titulo: 'Lee el código',
    texto:
      'Exploradores leen el repositorio por lotes y devuelven lo que encuentran con evidencia: pantallas, objetivos, reglas, breakpoints y contenido. Si el sitio corre, el render mide qué se ve en cada tamaño de pantalla.',
  },
  {
    titulo: 'Arma y sortea',
    texto:
      'El motor arma una red bayesiana de perfiles, P(perfil), y una cadena de Markov de uso, P(flujo | perfil). Sortea la población con una semilla y calcula exacto el desenlace de cada persona, con su incertidumbre.',
  },
  {
    titulo: 'Informa',
    texto:
      'Deja el informe en HTML y Markdown, dos planillas y un manifiesto: quién logra su objetivo, quién llega por otra ruta, quién termina en otro objetivo, quién se va y qué cambia si arreglas cada fricción.',
  },
]

/** Desenlaces de la corrida de ejemplo, de cada 100 llegadas. Cifras ilustrativas. */
export const DESENLACES = [
  { nombre: 'Logra por la ruta prevista', p50: 47.2, p10: 29.8, p90: 67.8 },
  { nombre: 'Logra por otra ruta', p50: 12.8, p10: 6.1, p90: 21.4 },
  { nombre: 'Termina en otro objetivo', p50: 3.2, p10: 1, p90: 7.5 },
  { nombre: 'Se va sin nada', p50: 36.7, p10: 20.4, p90: 55.3 },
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

/** La ficha de una corrida de ejemplo: de la pregunta al informe reproducible. */
export const CORRIDA = [
  ['Pregunta', '/statfish:simular "¿Quién no logra agendar?"'],
  ['Carpeta', 'statfish/2026-12-03-agendar/'],
  ['Informe', 'informe.html, informe.md'],
  ['Planillas', 'salida/perfiles.csv, salida/usuarios.csv'],
  ['Manifiesto', 'manifiesto.json'],
  ['Reproducir', 'statfish reproducir statfish/2026-12-03-agendar'],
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

function Desenlace({ nombre, p50, p10, p90, perdida = false }) {
  return (
    <li className={perdida ? 'perdida' : undefined}>
      <span className="desenlace-nombre">{nombre}</span>
      <span className="desenlace-valor">{decimal(p50)}</span>
      <span className="regla" role="img" aria-label={`${decimal(p50)}, de ${decimal(p10)} a ${decimal(p90)}`}>
        <span className="banda" style={{ left: porcentaje(p10), width: porcentaje(p90 - p10) }} />
        <span className="punto" style={{ left: porcentaje(p50) }} />
      </span>
    </li>
  )
}

function Mas() {
  return (
    <svg className="mas" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path d="M8 2v12M2 8h12" />
    </svg>
  )
}

export default function Inicio() {
  return (
    <Pagina>
      <section className="portada">
        <h1>Simula miles de usuarios desde tu código, en una tanda.</h1>
        <p className="bajada">
          Óscar lee tu repositorio una vez y el motor sortea a toda la población: quién no logra qué, en qué paso y por
          qué. Como MiroFish, pero con un solo agente y con cifras que se repiten byte a byte.
        </p>
        <Ficha id="ficha-portada" />
        <figure className="lamina">
          <div className="lamina-foto">
            <img
              src="/oscar-lamina.webp"
              width="554"
              height="330"
              alt="Óscar, un pez óscar albino de cuerpo perla con jaspeado naranja y ojo rojo, fotografiado sobre fondo negro"
              fetchPriority="high"
            />
            {CLAVE.map(({ parte, x, y }, i) => (
              <span key={parte} className="marcador" style={{ left: x, top: y }} aria-hidden="true">
                {i + 1}
              </span>
            ))}
          </div>
          <figcaption>
            <p className="especie">
              Óscar (<i>Astronotus ocellatus</i>), investigador de Statfish
            </p>
            <ol className="clave">
              {CLAVE.map(({ parte, texto }) => (
                <li key={parte}>
                  <span>
                    <b>{parte}.</b> {texto}
                  </span>
                </li>
              ))}
            </ol>
          </figcaption>
        </figure>
      </section>

      <section className="seccion" id="enjambre" aria-labelledby="enjambre-titulo">
        <h2 id="enjambre-titulo">Un enjambre paga por cada persona. Statfish, por leer el código.</h2>
        <p className="entrada">
          MiroFish y otros simuladores de enjambre le dan un agente de lenguaje a cada persona y lo hacen decidir en cada
          ronda. Statfish usa un solo agente, que lee el código, y un motor determinista que sortea a la población
          entera.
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

      <section className="seccion" id="metodo" aria-labelledby="metodo-titulo">
        <h2 id="metodo-titulo">Cómo investiga Óscar</h2>
        <p className="entrada">
          Una corrida recorre ocho etapas, de leer el repositorio a calibrar con datos reales. Caben en tres pasos.
        </p>
        <div className="metodo">
          <ol className="pasos">
            {PASOS.map(({ titulo, texto }) => (
              <li key={titulo}>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
          <figure className="ficha corrida">
            <figcaption className="ficha-cabeza">
              <span>Corrida de ejemplo</span>
              <span>semilla 20261203</span>
            </figcaption>
            <dl className="campos">
              {CORRIDA.map(([campo, valor]) => (
                <div key={campo}>
                  <dt>{campo}</dt>
                  <dd>
                    <code>{valor}</code>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="ficha-pie">Iguales byte a byte: 31 de 31 archivos.</p>
          </figure>
        </div>
      </section>

      <section className="seccion" id="informe" aria-labelledby="informe-titulo">
        <h2 id="informe-titulo">Lo que trae el informe</h2>
        <p className="entrada">
          Una corrida de ejemplo sobre Taller Brisa, un sitio de prueba. Las cifras son ilustrativas: muestran la forma
          del resultado, no un caso real.
        </p>
        <div className="informe">
          <figure className="grafico">
            <h3>En el ejemplo, 47,2 de cada 100 logran su objetivo por la ruta prevista (de 29,8 a 67,8)</h3>
            <p className="grafico-guia">De cada 100 llegadas. El punto es la mediana; la banda va de p10 a p90.</p>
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
        </div>
      </section>

      <section className="seccion" id="preguntas" aria-labelledby="preguntas-titulo">
        <h2 id="preguntas-titulo">Preguntas</h2>
        <div className="preguntas">
          {PREGUNTAS.map(([pregunta, respuesta]) => (
            <details key={pregunta}>
              <summary>
                {pregunta}
                <Mas />
              </summary>
              <p>{respuesta}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="seccion cierre" aria-labelledby="cierre-titulo">
        <div className="cierre-texto">
          <h2 id="cierre-titulo">Pon a Óscar a investigar tu repo</h2>
          <p>Dos comandos y una pregunta. Óscar lee, el motor sortea y el informe queda en tu repositorio.</p>
        </div>
        <Ficha id="ficha-cierre" />
      </section>
    </Pagina>
  )
}
