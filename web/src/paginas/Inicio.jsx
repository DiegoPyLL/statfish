import EnlaceExterno from '../components/EnlaceExterno.jsx'
import Ficha from '../components/Ficha.jsx'
import Pagina from '../components/Pagina.jsx'
import { VinetaLista, VinetaLotes, VinetaPerfil, VinetaPoblacion, VinetaPregunta } from '../components/Vinetas.jsx'
import { decimal, porcentaje } from '../lib/formato.js'

/** La comparación con un enjambre, según el análisis de viabilidad del proyecto. */
export const COMPARACION = [
  ['Quién decide cada paso', 'Un agente de lenguaje por persona, en cada ronda', 'Una cadena de uso sorteada con semilla, y el agente solo lee el código'],
  ['El costo crece con', 'Personas por rondas', 'El tamaño del código, y la población cuesta 0 tokens'],
  ['Dos corridas con lo mismo', 'Dan resultados distintos', 'Dan los mismos bytes'],
  ['Probabilidades', 'No las declara', 'Explícitas, con su intervalo'],
  ['De dónde sale un hallazgo', 'De las respuestas de los agentes', 'De una línea del código, con archivo:línea'],
  ['Interacción entre usuarios', 'Sí, opinión y contagio', 'El boca a boca entre quienes llegan, con su fórmula y su intervalo'],
]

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
  alt: 'Óscar, un pez óscar de cuerpo perla con jaspeado naranja y manchas negras, de perfil',
  autor: 'Daniel Franco',
  fuente: 'https://www.pexels.com/photo/close-up-of-oscar-fish-15431850/',
}

/** Lo que ocupa la foto: su columna desde 64rem (algo menos de la mitad de la pantalla) y el ancho del texto debajo. */
export const TAMANOS_OSCAR = '(min-width: 64rem) 42vw, calc(100vw - 2.5rem)'

const variantesOscar = (formato) => FOTO_OSCAR.anchos.map((ancho) => `/oscar-${ancho}.${formato} ${ancho}w`).join(', ')

/**
 * Las tres cifras bajo la ficha. Cada una resume una frase que la página ya
 * dice: el paso 7 (población a 0 tokens), la entrada de la comparación (un solo
 * agente) y el paso 8 (misma semilla, mismos bytes).
 */
export const CIFRAS = [
  ['Tú defines la cantidad de usuarios', 'y lo mejor es que te caben en la ventana de uso'],
  ['1 agente', 'lee el código, asigna perfiles y probabilidades y el motor sortea'],
  ['Modelo determinista', 'siempre llegará al mismo resultado'],
]

/**
 * Desenlaces de la corrida de ejemplo, de cada 100 llegadas, con su intervalo de
 * p5 a p95, como en el informe. Cifras ilustrativas. `marca` es cómo se dibuja
 * cada persona en la viñeta de la población.
 */
export const DESENLACES = [
  { nombre: 'Logra por la ruta prevista', marca: 'prevista', p50: 47.2, p5: 29.8, p95: 67.8 },
  { nombre: 'Logra por otra ruta', marca: 'otra-ruta', p50: 12.8, p5: 4.8, p95: 21.7 },
  { nombre: 'Termina en otro objetivo', marca: 'otro-objetivo', p50: 3.2, p5: 0.7, p95: 6.2 },
  { nombre: 'Se va sin nada', marca: 'sin-nada', p50: 36.7, p5: 24.8, p95: 51.1 },
]
export const PERDIDA = { nombre: 'Se pierde por el código', p50: 21.5, p5: 10, p95: 35.4 }

export const FRICCIONES = [
  {
    id: 'R4',
    texto: 'Los botones de los planes tienen poco contraste.',
    evidencia: 'src/planes.html:42',
    cifra: '105,6 de cada 1.000 llegadas se van (de 23,9 a 205,9)',
  },
  {
    id: 'R3',
    texto: 'Bajo 768 px, el botón de agendar queda dentro del menú colapsado.',
    evidencia: 'src/index.html:18',
    cifra: '93,5 de cada 1.000 llegadas se van (de 35,2 a 165,2)',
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
 * Los lotes en que la corrida de ejemplo reparte la lectura del código, cada
 * uno con sus archivos y lo que encontró su explorador. Cada hallazgo
 * es `[categoría, lo que dice, archivo:línea]` y describe el producto, no un
 * error.
 */
export const LOTES = [
  {
    id: 'L1',
    archivos: ['src/index.html', 'src/planes.html'],
    hallazgos: [
      ['objetivos', 'mantención básica, plan premium y plan empresa', 'src/planes.html:30'],
      ['pantallas', 'la portada y el formulario, con sus botones', 'src/index.html:18'],
      ['audiencia', 'ciclistas de Santiago y flotas de reparto', 'src/index.html:9'],
    ],
  },
  {
    id: 'L2',
    archivos: ['src/app.js'],
    hallazgos: [['reglas', 'el nombre no admite guion ni apóstrofo', 'src/app.js:12']],
  },
  {
    id: 'L3',
    archivos: ['src/estilos.css'],
    hallazgos: [['entorno', 'bajo 768 px, el menú se colapsa', 'src/estilos.css:88']],
  },
]

/** Los lotes, unidos por el motor: un archivo por categoría, como los escribe `statfish descubrimientos`. */
export const DESCUBRIMIENTOS = {
  titulo: 'descubrimientos/',
  filas: LOTES.flatMap(({ hallazgos }) => hallazgos.map(([categoria, texto]) => [`${categoria}.toml`, texto])),
  pie: 'statfish evidencia: todas las citas siguen vigentes en el commit.',
}

/**
 * Un perfil del ejemplo: la base de nueve rasgos, en su combinación más común,
 * y los rasgos que sumó la búsqueda en el código, cada uno con su cita.
 */
export const PERFIL = {
  nombre: 'Perfil: celular o tablet',
  base: [
    ['Género', 'hombre'],
    ['Edad', '18 a 29'],
    ['Nivel socioeconómico', 'D'],
    ['Nivel tecnológico', 'medio'],
    ['Ubicación', 'sur de Santiago'],
    ['Objetivo', 'mantención básica'],
    ['Necesidad', 'urgencia'],
    ['Dispositivo', 'celular'],
    ['Pantalla', '360 × 800'],
  ],
  sumados: [
    ['Quién pide', 'una persona', 'src/app.js:14'],
    ['Nombre con guion o apóstrofo', 'no', 'src/app.js:12'],
  ],
}

/** Las reglas que mantienen coherentes a las personas del ejemplo. */
export const COHERENCIA = {
  titulo: 'modelo.toml',
  filas: [
    ['restricción', 'sin RUT de empresa, nadie cotiza el plan empresa'],
    ['dependencia', 'el objetivo depende del nivel socioeconómico'],
    ['cota', 'con NSE D o E, pocos buscan el plan premium'],
    ['revisores', 'cuenta lo que marcan dos de tres'],
  ],
  pie: 'Cada marca de los revisores se vuelve una de estas reglas.',
}

/**
 * Lo que mide el render en un celular: los botones de las fricciones R3 y R4,
 * con su selector.
 */
export const RENDER = {
  titulo: 'render/inicio/360x800',
  filas: [
    ['#cta-agendar-portada', 'a la vista'],
    ['#cta-agendar-cabecera', 'no se ve: queda dentro del menú'],
    ['#cta-premium', 'se ve, con poco contraste'],
  ],
  pie: 'De ahí sale P(encuentra) de cada botón, en la pantalla de cada persona.',
}

/** Las mismas medianas de los desenlaces, en personas enteras de cada 100. */
export const POBLACION = DESENLACES.map(({ nombre, marca, p50 }) => ({ nombre, marca, personas: Math.round(p50) }))

/**
 * Las ocho etapas de una corrida, en orden y en palabras simples, cada una con
 * quién la hace y su viñeta. `detalle` guarda lo técnico aparte, para quien
 * quiera saber cómo funciona por dentro.
 */
export const PASOS = [
  {
    quien: 'Tú, en Claude Code',
    titulo: 'Le haces una pregunta',
    texto: 'Dentro de tu repositorio escribes lo que quieres saber. No necesitas datos de tus usuarios.',
    detalle: 'Un repositorio chico se lee entero. En uno grande, primero las rutas, los formularios y los estilos.',
    vineta: <VinetaPregunta pregunta={CORRIDA.pregunta} />,
  },
  {
    quien: 'Claude Code lee',
    titulo: 'Explora tu código por lotes',
    texto:
      'Un explorador por lote, en paralelo, recorre pantallas, formularios, estilos y configuración. Cada hallazgo llega con su archivo:línea.',
    detalle: 'Sin cita no hay regla: lo que no trae evidencia no entra al modelo.',
    vineta: <VinetaLotes lotes={LOTES} />,
  },
  {
    quien: 'El motor une',
    titulo: 'Junta lo descubierto',
    texto:
      'Une los lotes en un mapa de tu producto: sus objetivos, sus pantallas, sus reglas y a quién le habla. De ahí salen los perfiles.',
    detalle: 'statfish evidencia comprueba que cada cita siga vigente en tu commit.',
    vineta: <VinetaLista {...DESCUBRIMIENTOS} />,
  },
  {
    quien: 'Claude Code declara, el motor calcula',
    titulo: 'Arma los perfiles desde tu código',
    texto:
      'Cada perfil parte de una base de nueve rasgos, de la edad a la pantalla. La búsqueda en tu código le suma los que tu producto distingue.',
    detalle:
      'Cada rasgo sale de una fuente pública, como el INE o StatCounter, o de cinco estimaciones independientes con rango.',
    vineta: <VinetaPerfil {...PERFIL} />,
  },
  {
    quien: 'Claude Code revisa',
    titulo: 'Revisa que cada persona tenga sentido',
    texto:
      'Lo que tu código impide no pasa y lo improbable queda con un tope, para que ninguna persona simulada sea una combinación imposible.',
    detalle:
      'Tres revisores, cada uno por su cuenta, marcan combinaciones raras en una muestra. No cambian cifras: cada marca se vuelve una regla.',
    vineta: <VinetaLista {...COHERENCIA} />,
  },
  {
    quien: 'El render mide, si tu sitio corre',
    titulo: 'Mira qué se ve en cada pantalla',
    texto:
      'Abre tu producto con Playwright en los tamaños que cubren a la mayoría y mide qué botones se ven, cuáles se tapan y cuáles quedan bajo el pliegue.',
    detalle: 'Es opcional y pide permiso antes de instalar nada. Sin render, encontrar un botón queda como un supuesto con rango.',
    vineta: <VinetaLista {...RENDER} />,
  },
  {
    quien: 'El motor sortea, sin LLM',
    titulo: 'Simula a miles de personas',
    texto:
      'Claude Code traza desde tu código el camino de cada objetivo, y el motor sortea con una semilla a las personas que lo recorren. 40.000 personas cuestan 0 tokens.',
    detalle: 'Por dentro: una red bayesiana de perfiles, P(perfil), y una cadena de Markov de uso, P(flujo | perfil).',
    vineta: <VinetaPoblacion semilla={CORRIDA.semilla} grupos={POBLACION} />,
  },
  {
    quien: 'El motor escribe, sin red',
    titulo: 'Te entrega el informe',
    texto:
      'Queda en tu repositorio, en HTML y Markdown, con dos planillas y un manifiesto. La misma semilla da los mismos bytes.',
    detalle: 'statfish reproducir recalcula la corrida sin Claude Code ni ningún LLM.',
    vineta: <VinetaLista titulo={CORRIDA.carpeta} filas={CORRIDA.archivos} pie={CORRIDA.reproducida} />,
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
    'No simula conversaciones entre usuarios. El boca a boca entra como un modelo con supuestos declarados: cada persona puede contar cómo le fue a quienes llegan después, y el informe dice cuánto cambia el resultado.',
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
function Desenlace({ nombre, p50, p5, p95, perdida = false }) {
  const banda = {
    left: porcentaje(p5),
    width: porcentaje(p95 - p5),
    '--mediana': porcentaje(((p50 - p5) / (p95 - p5)) * 100),
  }
  return (
    <li className={perdida ? 'perdida' : undefined}>
      <span className="desenlace-nombre">{nombre}</span>
      <span className="desenlace-valor">{decimal(p50)}</span>
      <span className="regla" role="img" aria-label={`${decimal(p50)}, de ${decimal(p5)} a ${decimal(p95)}`}>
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
            <EnlaceExterno href={FOTO_OSCAR.fuente}>{FOTO_OSCAR.autor}</EnlaceExterno>, Pexels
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
          Una corrida pasa por ocho etapas, de tu pregunta al informe. El modelo de lenguaje lee el código y describe
          probabilidades. El sorteo y las cifras son del motor.
        </p>
        <ol className="pasos" style={{ '--pasos': PASOS.length }}>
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
        <p className="nota">
          Hay una etapa más, opcional: si tienes conteos reales sin datos personales, <code>/statfish:calibrar</code>{' '}
          corrige los supuestos y muestra cuánto dependía de ellos cada cifra.
        </p>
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
            Cifras por cada 100 personas que llegan. El punto marca la mediana y la banda, el rango probable (de p5 a
            p95).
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
