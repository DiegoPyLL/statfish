/**
 * Los textos del sitio en español, que es el original: los demás idiomas tienen
 * esta misma forma, clave por clave (tests/idiomas/textos.test.js). Lo que va
 * entre llaves, como `{autor}`, lo rellena el componente: un enlace, una cifra
 * con su formato o un nombre propio. Las rutas, las órdenes, las citas y las
 * cifras no están aquí: son las mismas en todos (src/paginas/Inicio.jsx).
 *
 * En chino y japonés, `\u200B` marca dónde puede cortarse un titular: sin
 * espacios, el navegador lo cortaría a mitad de palabra.
 */
export default {
  paginas: {
    '/': {
      titulo: 'Statfish: simula a tus usuarios desde el código',
      descripcion:
        'Plugin de Claude Code que lee tu repo y simula a miles de usuarios en una sola tanda: quién no logra qué, en qué paso y por qué, con cifras reproducibles.',
    },
    '/documentacion': {
      titulo: 'Documentación de Statfish: instalación, uso y referencia',
      descripcion:
        'Instala Statfish en Claude Code, haz tu primera corrida, lee el informe y resuelve problemas. Con cada comando, el formato del modelo y las fórmulas.',
    },
    '/404': {
      titulo: 'Página no encontrada — Statfish',
      descripcion: 'La página que buscas no existe.',
    },
  },
  altImagen:
    'Óscar, el pez óscar naranja y perla que investiga para Statfish, sobre fondo negro junto al nombre del plugin',
  enlaceExterno: ' (se abre en otra pestaña)',
  saltar: 'Saltar al contenido',
  navegacion: {
    nombre: 'Principal',
    metodo: 'Cómo funciona',
    informe: 'Informe',
    enjambre: 'Comparación',
    preguntas: 'Preguntas',
    documentacion: 'Documentación',
    instalar: 'Instalar',
    tema: 'Tema claro',
    idioma: 'Idioma',
  },
  copiar: {
    boton: 'Copiar',
    comando: ' el comando {n}',
    codigo: ' el código',
    hecho: 'Copiado',
    fallo: 'Selecciónalo',
    avisoHecho: 'Copiado al portapapeles.',
    avisoFallo: 'No se pudo copiar. El código quedó seleccionado.',
  },
  // El pez tapa parte de la última letra de la segunda línea (desde 64rem) o de la
  // última (debajo): cada idioma parte el título donde no se pierda una palabra.
  pie: {
    titulo: 'Pon a Óscar\na investigar\ntu repo',
    alt: 'Un pez óscar de color natural, gris con jaspeado naranja, que entra por la esquina y tapa el final del título',
    credito:
      'Foto: un óscar de color natural, de {autor} en Wikimedia Commons, con licencia {licencia}. Se rescató la sombra con la versión original de 2006, se reescaló con Real-ESRGAN, se realzó el detalle y se recortó del fondo.',
    codigo: 'Código en GitHub',
  },
  ficha: {
    titulo: 'Instalar y usar',
    version: 'Versión {version}',
    uso: '¿Quién no logra contactar, en qué paso y por qué?',
    pie: 'Los dos primeros van en la terminal y el tercero, en Claude Code dentro de tu repo. Requiere Python 3.11 o más. {documentacion}. {codigo}',
    documentacion: 'Lee la documentación',
    codigo: 'Ver el código en GitHub',
  },
  portada: {
    guia: 'Inicio',
    titulo: 'Simula miles de usuarios desde tu código, en una tanda.',
    bajada:
      'Un plugin de Claude Code que lee tu repositorio y simula a miles de personas usando tu producto: quién no logra qué, en qué paso y por qué, con la línea de código que lo causa.',
    alt: 'Óscar, un pez óscar de cuerpo perla con jaspeado naranja y manchas negras, de perfil',
    epigrafe: 'Óscar ({especie}), investigador de Statfish · Foto: {autor}, Pexels',
  },
  cifras: [
    ['250.000 usuarios', 'de base, modificables, y lo mejor es que te caben en la ventana de uso'],
    ['1 agente', 'lee el código, asigna perfiles y probabilidades y el motor sortea'],
    ['Modelo determinista', 'siempre llegará al mismo resultado'],
  ],
  metodo: {
    titulo: 'Cómo funciona',
    entrada:
      'Una corrida pasa por ocho etapas, de tu pregunta al informe. El modelo de lenguaje lee el código y describe probabilidades. El sorteo y las cifras son del motor.',
    nota: 'Hay una etapa más, opcional: si tienes conteos reales sin datos personales, {calibrar} corrige los supuestos y muestra cuánto dependía de ellos cada cifra.',
    pasos: [
      {
        quien: 'Tú, en Claude Code',
        titulo: 'Le haces una pregunta',
        texto: 'Dentro de tu repositorio escribes lo que quieres saber. No necesitas datos de tus usuarios.',
        detalle: 'Un repositorio chico se lee entero. En uno grande, primero las rutas, los formularios y los estilos.',
      },
      {
        quien: 'Claude Code lee',
        titulo: 'Explora tu código por lotes',
        texto:
          'Un explorador por lote, en paralelo, recorre pantallas, formularios, estilos y configuración. Cada hallazgo llega con su archivo:línea.',
        detalle: 'Sin cita no hay regla: lo que no trae evidencia no entra al modelo.',
      },
      {
        quien: 'El motor une',
        titulo: 'Junta lo descubierto',
        texto:
          'Une los lotes en un mapa de tu producto: sus objetivos, sus pantallas, sus reglas y a quién le habla. De ahí salen los perfiles.',
        detalle: 'statfish evidencia comprueba que cada cita siga vigente en tu commit.',
      },
      {
        quien: 'Claude Code declara, el motor calcula',
        titulo: 'Arma los perfiles desde tu código',
        texto:
          'Cada perfil parte de una base de nueve rasgos, de la edad a la pantalla. La búsqueda en tu código le suma los que tu producto distingue.',
        detalle:
          'Cada rasgo sale de una fuente pública, como el INE o StatCounter, o de cinco estimaciones independientes con rango.',
      },
      {
        quien: 'Claude Code revisa',
        titulo: 'Revisa que cada persona tenga sentido',
        texto:
          'Lo que tu código impide no pasa y lo improbable queda con un tope, para que ninguna persona simulada sea una combinación imposible.',
        detalle:
          'Tres revisores, cada uno por su cuenta, marcan combinaciones raras en una muestra. No cambian cifras: cada marca se vuelve una regla.',
      },
      {
        quien: 'El render mide, si tu sitio corre',
        titulo: 'Mira qué se ve en cada pantalla',
        texto:
          'Abre tu producto con Playwright en los tamaños que cubren a la mayoría y mide qué botones se ven, cuáles se tapan y cuáles quedan bajo el pliegue.',
        detalle: 'Es opcional y pide permiso antes de instalar nada. Sin render, encontrar un botón queda como un supuesto con rango.',
      },
      {
        quien: 'El motor sortea, sin LLM',
        titulo: 'Simula a miles de personas',
        texto:
          'Claude Code traza desde tu código el camino de cada objetivo, y el motor sortea con una semilla a las personas que lo recorren. 250.000 personas cuestan 0 tokens.',
        detalle: 'Por dentro: una red bayesiana de perfiles, P(perfil), y una cadena de Markov de uso, P(flujo | perfil).',
      },
      {
        quien: 'El motor escribe, sin red',
        titulo: 'Te entrega el informe',
        texto:
          'Queda en tu repositorio, en HTML y Markdown, con dos planillas y un manifiesto. La misma semilla da los mismos bytes.',
        detalle: 'statfish reproducir recalcula la corrida sin Claude Code ni ningún LLM.',
      },
    ],
  },
  vinetas: {
    ejemplo: 'ejemplo',
    pregunta: {
      lugar: 'tu repositorio',
      texto: '¿Quién no logra agendar?',
      sigue: '{orden} mide el repositorio y reparte su lectura en lotes',
    },
    lotes: {
      modo: 'en paralelo',
      // Uno por hallazgo, en el orden de LOTES (src/paginas/Inicio.jsx).
      hallazgos: [
        'mantención básica, plan premium y plan empresa',
        'la portada y el formulario, con sus botones',
        'ciclistas de Santiago y flotas de reparto',
        'el nombre no admite guion ni apóstrofo',
        'bajo 768 px, el menú se colapsa',
      ],
      pie: 'Cada hallazgo describe tu producto, con la línea que lo prueba.',
    },
    descubrimientos: { pie: 'statfish evidencia: todas las citas siguen vigentes en el commit.' },
    perfil: {
      nombre: 'Perfil: celular o tablet',
      base: 'La base: {n} rasgos, en su combinación más común',
      rasgos: [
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
      sumados: 'Lo que sumó la búsqueda en tu código',
      rasgosSumados: [
        ['Quién pide', 'una persona'],
        ['Nombre con guion o apóstrofo', 'no'],
      ],
    },
    coherencia: {
      filas: [
        ['restricción', 'sin RUT de empresa, nadie cotiza el plan empresa'],
        ['dependencia', 'el objetivo depende del nivel socioeconómico'],
        ['cota', 'con NSE D o E, pocos buscan el plan premium'],
        ['revisores', 'cuenta lo que marcan dos de tres'],
      ],
      pie: 'Cada marca de los revisores se vuelve una de estas reglas.',
    },
    render: {
      filas: ['a la vista', 'no se ve: queda dentro del menú', 'se ve, con poco contraste'],
      pie: 'De ahí sale P(encuentra) de cada botón, en la pantalla de cada persona.',
    },
    poblacion: {
      titulo: 'De cada {n} personas',
      semilla: 'semilla {semilla}',
      pie: 'Son medianas del ejemplo. Los rangos están en el informe.',
    },
    carpeta: {
      archivos: [
        'el informe, para leer',
        'el mismo, en Markdown',
        'un perfil por fila',
        'una persona por fila',
        'la huella de cada archivo',
      ],
      pie: 'statfish reproducir: 31 de 31 archivos iguales byte a byte.',
    },
  },
  informe: {
    guia: 'El informe',
    titulo: 'Lo que trae el informe',
    entrada:
      'Una corrida de ejemplo sobre Taller Brisa, un sitio de prueba. Las cifras son ilustrativas y no vienen de un caso real. El informe dice cuántos logran su objetivo, cuántos se pierden por el código y qué fricción pesa más.',
    grafico: 'En el ejemplo, {p50} de cada 100 logran su objetivo por la ruta prevista (de {p5} a {p95})',
    leyenda:
      'Cifras por cada 100 personas que llegan. El punto marca la mediana y la banda, el rango probable (de p5 a p95).',
    desenlaces: {
      prevista: 'Logra por la ruta prevista',
      'otra-ruta': 'Logra por otra ruta',
      'otro-objetivo': 'Termina en otro objetivo',
      'sin-nada': 'Se va sin nada',
      perdida: 'Se pierde por el código',
    },
    intervalo: '{p50}, de {p5} a {p95}',
    fricciones: 'Las fricciones que más pesan',
    friccion: '{p50} de cada 1.000 llegadas se van (de {p5} a {p95})',
    textosFricciones: {
      R4: 'Los botones de los planes tienen poco contraste.',
      R3: 'Bajo 768 px, el botón de agendar queda dentro del menú colapsado.',
    },
  },
  comparacion: {
    guia: 'La comparación',
    titulo: '¿Por qué no un enjambre de agentes?',
    entrada:
      'Simuladores como MiroFish le dan un agente de lenguaje a cada persona y lo hacen decidir en cada ronda. Statfish usa un solo agente para leer el código y deja el sorteo a un motor determinista.',
    columnas: ['Aspecto', 'Enjambre de agentes', 'Statfish'],
    filas: [
      ['Quién decide cada paso', 'Un agente de lenguaje por persona, en cada ronda', 'Una cadena de uso sorteada con semilla, y el agente solo lee el código'],
      ['El costo crece con', 'Personas por rondas', 'El tamaño del código, y la población cuesta 0 tokens'],
      ['Dos corridas con lo mismo', 'Dan resultados distintos', 'Dan los mismos bytes'],
      ['Probabilidades', 'No las declara', 'Explícitas, con su intervalo'],
      ['De dónde sale un hallazgo', 'De las respuestas de los agentes', 'De una línea del código, con archivo:línea'],
      ['Interacción entre usuarios', 'Sí, opinión y contagio', 'El boca a boca entre quienes llegan, con su fórmula y su intervalo'],
    ],
    nota: 'Con Claude Sonnet 5.5, el análisis de viabilidad del proyecto estima unos US$ 52 para un enjambre de 100 agentes durante 40 rondas, y unos US$ 2,8 para una corrida de Statfish sobre un repositorio mediano. Son estimaciones, no mediciones.',
  },
  preguntas: {
    titulo: 'Preguntas',
    lista: [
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
    ],
  },
  noEncontrada: {
    titulo: 'Página no encontrada',
    texto: 'La dirección que buscas no existe. {volver}.',
    volver: 'Volver al inicio',
  },
  documentacion: {
    titulo: 'Documentación',
    bajada:
      'Todo lo que necesitas para instalar Statfish, correrlo en tu repositorio, leer el informe y resolver lo que salga mal.',
    indice: 'Índice',
    nombreIndice: 'Índice de la documentación',
    rotulos: { terminal: 'Terminal', salida: 'Salida' },
    grupos: { empezar: 'Empezar', usar: 'Usar', referencia: 'Referencia', proyecto: 'Proyecto' },
    secciones: {
      'que-es': 'Qué es',
      instalar: 'Instalar',
      'primera-corrida': 'Tu primera corrida',
      skills: 'Skills y agentes',
      etapas: 'Etapas y carpeta',
      'leer-informe': 'Leer el informe',
      render: 'Render de pantallas',
      reproducir: 'Reproducir y comparar',
      calibrar: 'Calibrar',
      problemas: 'Problemas frecuentes',
      comandos: 'Comandos',
      modelo: 'modelo.toml',
      expresiones: 'Expresiones',
      comprobacion: 'Comprobar fricciones',
      informe: 'Informe y marcadores',
      formulas: 'Fórmulas',
      metodo: 'Método',
      fuentes: 'Fuentes',
      limites: 'Privacidad y límites',
      ampliar: 'Ampliar y licencia',
      glosario: 'Glosario',
    },
  },
}
