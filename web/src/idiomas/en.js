/** Los textos del sitio en inglés. La forma y lo que va entre llaves están explicados en es.js. */
export default {
  paginas: {
    '/': {
      titulo: 'Statfish: simulate your users from your code',
      descripcion:
        'Claude Code plugin that reads your repo and simulates thousands of users in a single batch: who fails at what, at which step and why, with reproducible figures.',
    },
    '/documentacion': {
      titulo: 'Statfish documentation: install, use and reference',
      descripcion:
        'Install Statfish in Claude Code, do your first run, read the report and solve problems. With every command, the model format and the formulas.',
    },
    '/404': {
      titulo: 'Page not found — Statfish',
      descripcion: 'The page you are looking for does not exist.',
    },
  },
  altImagen:
    'Óscar, the orange and pearl oscar fish who investigates for Statfish, on a black background next to the name of the plugin',
  enlaceExterno: ' (opens in a new tab)',
  saltar: 'Skip to content',
  navegacion: {
    nombre: 'Main',
    metodo: 'How it works',
    informe: 'Report',
    enjambre: 'Comparison',
    preguntas: 'Questions',
    documentacion: 'Documentation',
    instalar: 'Install',
    tema: 'Light theme',
    idioma: 'Language',
  },
  copiar: {
    boton: 'Copy',
    comando: ' command {n}',
    codigo: ' the code',
    hecho: 'Copied',
    fallo: 'Select it',
    avisoHecho: 'Copied to the clipboard.',
    avisoFallo: 'Could not copy. The code is now selected.',
  },
  pie: {
    titulo: 'Put Óscar\non your\nrepo',
    alt: 'An oscar fish in its natural color, gray with orange marbling, swimming in from the corner and covering the end of the title',
    credito:
      'Photo: an oscar fish in its natural color, by {autor} on Wikimedia Commons, licensed under {licencia}. Its shadows recovered from the original 2006 version, upscaled with Real-ESRGAN, with its detail enhanced and its background removed.',
    codigo: 'Code on GitHub',
  },
  ficha: {
    titulo: 'Install and use',
    version: 'Version {version}',
    uso: 'Who fails to get in touch, at which step and why?',
    pie: 'The first two go in the terminal and the third one, in Claude Code inside your repo. Requires Python 3.11 or later. {documentacion}. {codigo}',
    documentacion: 'Read the documentation',
    codigo: 'See the code on GitHub',
  },
  portada: {
    guia: 'Home',
    titulo: 'Simulate thousands of users from your code, in one batch.',
    bajada:
      'A Claude Code plugin that reads your repository and simulates thousands of people using your product: who fails at what, at which step and why, with the line of code that causes it.',
    alt: 'Óscar, an oscar fish with a pearl body, orange marbling and black spots, in profile',
    epigrafe: 'Óscar ({especie}), investigator at Statfish · Photo: {autor}, Pexels',
  },
  cifras: [
    ['250,000 users', 'by default, adjustable, and the best part is that they all fit in your usage window'],
    ['1 agent', 'reads the code, assigns profiles and probabilities, and the engine draws'],
    ['Deterministic model', 'it will always reach the same result'],
  ],
  metodo: {
    titulo: 'How it works',
    entrada:
      'A run goes through eight stages, from your question to the report. The language model reads the code and describes probabilities. The draws and the figures come from the engine.',
    nota: 'There is one more stage, and it is optional: if you have real counts without personal data, {calibrar} corrects the assumptions and shows how much each figure depended on them.',
    pasos: [
      {
        quien: 'You, in Claude Code',
        titulo: 'You ask a question',
        texto: 'Inside your repository, you write what you want to know. You do not need data from your users.',
        detalle: 'A small repository is read in full. In a large one, routes, forms and styles come first.',
      },
      {
        quien: 'Claude Code reads',
        titulo: 'It explores your code in batches',
        texto:
          'One explorer per batch, in parallel, goes through screens, forms, styles and configuration. Every finding comes with its file:line.',
        detalle: 'No citation, no rule: whatever comes without evidence stays out of the model.',
      },
      {
        quien: 'The engine merges',
        titulo: 'It puts the discoveries together',
        texto:
          'It merges the batches into a map of your product: its goals, its screens, its rules and who it speaks to. The profiles come from there.',
        detalle: 'statfish evidencia checks that every citation still holds in your commit.',
      },
      {
        quien: 'Claude Code declares, the engine calculates',
        titulo: 'It builds the profiles from your code',
        texto:
          'Every profile starts from a base of nine traits, from age to screen. The search through your code adds the ones your product tells apart.',
        detalle:
          'Every trait comes from a public source, such as the Chilean statistics office (INE) or StatCounter, or from five independent estimates with a range.',
      },
      {
        quien: 'Claude Code reviews',
        titulo: 'It checks that every person makes sense',
        texto:
          'What your code prevents does not happen and what is unlikely gets a cap, so that no simulated person is an impossible combination.',
        detalle:
          'Three reviewers, each on their own, flag odd combinations in a sample. They do not change figures: each flag becomes a rule.',
      },
      {
        quien: 'The render measures, if your site runs',
        titulo: 'It looks at what shows on each screen',
        texto:
          'It opens your product with Playwright in the sizes that cover most people and measures which buttons can be seen, which are covered and which fall below the fold.',
        detalle: 'It is optional and asks for permission before installing anything. Without a render, finding a button remains an assumption with a range.',
      },
      {
        quien: 'The engine draws, without an LLM',
        titulo: 'It simulates thousands of people',
        texto:
          'From your code, Claude Code traces the path to each goal, and the engine uses a seed to draw the people who walk it. 250,000 people cost 0 tokens.',
        detalle: 'Under the hood: a Bayesian network of profiles, P(profile), and a Markov chain of use, P(flow | profile).',
      },
      {
        quien: 'The engine writes, without a network',
        titulo: 'It hands you the report',
        texto:
          'It stays in your repository, in HTML and Markdown, with two spreadsheets and a manifest. The same seed gives the same bytes.',
        detalle: 'statfish reproducir recalculates the run without Claude Code or any LLM.',
      },
    ],
  },
  vinetas: {
    ejemplo: 'example',
    pregunta: {
      lugar: 'your repository',
      texto: 'Who fails to book?',
      sigue: '{orden} measures the repository and splits its reading into batches',
    },
    lotes: {
      modo: 'in parallel',
      hallazgos: [
        'basic maintenance, premium plan and business plan',
        'the home page and the form, with their buttons',
        'cyclists in Santiago and delivery fleets',
        'the name does not accept hyphens or apostrophes',
        'below 768 px, the menu collapses',
      ],
      pie: 'Every finding describes your product, with the line that proves it.',
    },
    descubrimientos: { pie: 'statfish evidencia: every citation still holds in the commit.' },
    perfil: {
      nombre: 'Profile: phone or tablet',
      base: 'The base: {n} traits, in their most common combination',
      rasgos: [
        ['Gender', 'male'],
        ['Age', '18 to 29'],
        ['Socioeconomic level', 'D'],
        ['Tech skills', 'medium'],
        ['Location', 'southern Santiago'],
        ['Goal', 'basic maintenance'],
        ['Need', 'urgency'],
        ['Device', 'phone'],
        ['Screen', '360 × 800'],
      ],
      sumados: 'What the search through your code added',
      rasgosSumados: [
        ['Who is asking', 'an individual'],
        ['Name with a hyphen or apostrophe', 'no'],
      ],
    },
    coherencia: {
      filas: [
        ['constraint', 'without a company tax ID, nobody gets a quote for the business plan'],
        ['dependency', 'the goal depends on the socioeconomic level'],
        ['bound', 'with SES D or E, few look for the premium plan'],
        ['reviewers', 'what two out of three flag counts'],
      ],
      pie: 'Every flag from the reviewers becomes one of these rules.',
    },
    render: {
      filas: ['in plain sight', 'not visible: it ends up inside the menu', 'visible, with low contrast'],
      pie: 'This is where P(finds) comes from for each button, on each person’s screen.',
    },
    poblacion: {
      titulo: 'Out of every {n} people',
      semilla: 'seed {semilla}',
      pie: 'These are medians from the example. The ranges are in the report.',
    },
    carpeta: {
      archivos: [
        'the report, to read',
        'the same one, in Markdown',
        'one profile per row',
        'one person per row',
        'the fingerprint of every file',
      ],
      pie: 'statfish reproducir: 31 of 31 files identical byte for byte.',
    },
  },
  informe: {
    guia: 'The report',
    titulo: 'What the report contains',
    entrada:
      'A sample run on Taller Brisa, a test site. The figures are illustrative and do not come from a real case. The report says how many people reach their goal, how many are lost because of the code and which friction weighs the most.',
    grafico: 'In the example, {p50} out of every 100 reach their goal through the intended path (from {p5} to {p95})',
    leyenda:
      'Figures per 100 people who arrive. The dot marks the median and the band, the likely range (from p5 to p95).',
    desenlaces: {
      prevista: 'Via the intended path',
      'otra-ruta': 'Via another path',
      'otro-objetivo': 'Ends up at another goal',
      'sin-nada': 'Leaves with nothing',
      perdida: 'Lost due to the code',
    },
    intervalo: '{p50}, from {p5} to {p95}',
    fricciones: 'The frictions that weigh the most',
    friccion: '{p50} out of every 1,000 arrivals leave (from {p5} to {p95})',
    textosFricciones: {
      R4: 'The buttons of the plans have low contrast.',
      R3: 'Below 768 px, the booking button ends up inside the collapsed menu.',
    },
  },
  comparacion: {
    guia: 'The comparison',
    titulo: 'Why not a swarm of agents?',
    entrada:
      'Simulators like MiroFish give each person a language agent and make it decide in every round. Statfish uses a single agent to read the code and leaves the draws to a deterministic engine.',
    columnas: ['Aspect', 'Swarm of agents', 'Statfish'],
    filas: [
      ['Who decides each step', 'One language agent per person, in every round', 'A chain of use drawn with a seed, while the agent only reads the code'],
      ['The cost grows with', 'People times rounds', 'The size of the code, and the population costs 0 tokens'],
      ['Two runs of the same thing', 'Give different results', 'Give the same bytes'],
      ['Probabilities', 'It does not state them', 'Explicit, with their interval'],
      ['Where a finding comes from', 'From the answers of the agents', 'From a line of code, with file:line'],
      ['Interaction between users', 'Yes, opinion and contagion', 'Word of mouth among those who arrive, with its formula and its interval'],
    ],
    nota: 'With Claude Sonnet 5.5, the feasibility analysis of the project estimates about US$52 for a swarm of 100 agents over 40 rounds, and about US$2.8 for one Statfish run on a medium-sized repository. These are estimates, not measurements.',
  },
  preguntas: {
    titulo: 'Questions',
    lista: [
      [
        'Do I need data from my users?',
        'No. Statfish starts from priors with a range and from public anchors, such as the distribution of screens by device. If you have real counts, /statfish:calibrar takes them in without personal data.',
      ],
      [
        'Does my code leave my machine?',
        'Claude Code reads it, just as in any other task of your session. The engine that draws and calculates runs on your machine, in Python and without a network.',
      ],
      [
        'Are the figures a forecast?',
        'No. They are priors with an interval, calculated from the code. They are useful for ranking frictions and comparing fixes, not for predicting sales.',
      ],
      [
        'What does it not do?',
        'It does not simulate conversations between users. Word of mouth comes in as a model with stated assumptions: each person can tell those who arrive later how it went, and the report says how much that changes the result.',
      ],
      [
        'What do I need to run it?',
        'Claude Code with plugins and Python 3.11 or later. Rendering the screens is optional: it uses Node 18 or later with Playwright, and the skill asks for confirmation before installing it.',
      ],
    ],
  },
  noEncontrada: {
    titulo: 'Page not found',
    texto: 'The address you are looking for does not exist. {volver}.',
    volver: 'Back to the home page',
  },
  documentacion: {
    titulo: 'Documentation',
    bajada:
      'Everything you need to install Statfish, run it on your repository, read the report and sort out whatever goes wrong.',
    indice: 'Contents',
    nombreIndice: 'Documentation contents',
    rotulos: { terminal: 'Terminal', salida: 'Output' },
    grupos: { empezar: 'Get started', usar: 'Use', referencia: 'Reference', proyecto: 'Project' },
    secciones: {
      'que-es': 'What it is',
      instalar: 'Install',
      'primera-corrida': 'Your first run',
      skills: 'Skills and agents',
      etapas: 'Stages and folder',
      'leer-informe': 'Read the report',
      render: 'Screen rendering',
      reproducir: 'Reproduce and compare',
      calibrar: 'Calibrate',
      problemas: 'Common problems',
      comandos: 'Commands',
      modelo: 'modelo.toml',
      expresiones: 'Expressions',
      comprobacion: 'Check frictions',
      informe: 'Report and markers',
      formulas: 'Formulas',
      metodo: 'Method',
      fuentes: 'Sources',
      limites: 'Privacy and limits',
      ampliar: 'Extend and license',
      glosario: 'Glossary',
    },
  },
}
