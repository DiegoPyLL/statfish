/** Los textos del sitio en portugués de Brasil. La forma y lo que va entre llaves están explicados en es.js. */
export default {
  paginas: {
    '/': {
      titulo: 'Statfish: simule seus usuários a partir do código',
      descripcion:
        'Plugin do Claude Code que lê seu repo e simula milhares de usuários de uma só vez: quem não consegue o quê, em que passo e por quê, com números reproduzíveis.',
    },
    '/documentacion': {
      titulo: 'Documentação do Statfish: instalação, uso e referência',
      descripcion:
        'Instale o Statfish no Claude Code, faça sua primeira execução, leia o relatório e resolva problemas. Com cada comando, o formato do modelo e as fórmulas.',
    },
    '/404': {
      titulo: 'Página não encontrada — Statfish',
      descripcion: 'A página que você procura não existe.',
    },
  },
  altImagen:
    'Óscar, o peixe óscar laranja e pérola que investiga para o Statfish, sobre fundo preto ao lado do nome do plugin',
  enlaceExterno: ' (abre em outra aba)',
  saltar: 'Ir para o conteúdo',
  navegacion: {
    nombre: 'Principal',
    metodo: 'Como funciona',
    informe: 'Relatório',
    enjambre: 'Comparação',
    preguntas: 'Perguntas',
    documentacion: 'Documentação',
    instalar: 'Instalar',
    tema: 'Tema claro',
    idioma: 'Idioma',
  },
  copiar: {
    boton: 'Copiar',
    comando: ' o comando {n}',
    codigo: ' o código',
    hecho: 'Copiado',
    fallo: 'Selecione',
    avisoHecho: 'Copiado para a área de transferência.',
    avisoFallo: 'Não foi possível copiar. O código ficou selecionado.',
  },
  pie: {
    titulo: 'Ponha Óscar\na investigar\no repo',
    alt: 'Um peixe óscar de cor natural, cinza com manchas laranja, que entra pelo canto e cobre o final do título',
    credito:
      'Foto: um óscar de cor natural, de {autor} no Wikimedia Commons, com licença {licencia}. A sombra foi recuperada da versão original de 2006; foi ampliada com Real-ESRGAN, teve o detalhe realçado e foi recortada do fundo.',
    codigo: 'Código no GitHub',
  },
  ficha: {
    titulo: 'Instalar e usar',
    version: 'Versão {version}',
    uso: 'Quem não consegue entrar em contato, em que passo e por quê?',
    pie: 'Os dois primeiros vão no terminal e o terceiro, no Claude Code dentro do seu repositório. Requer Python 3.11 ou mais recente. {documentacion}. {codigo}',
    documentacion: 'Leia a documentação',
    codigo: 'Ver o código no GitHub',
  },
  portada: {
    guia: 'Início',
    titulo: 'Simule milhares de usuários a partir do seu código, de uma vez.',
    bajada:
      'Um plugin do Claude Code que lê seu repositório e simula milhares de pessoas usando seu produto: quem não consegue o quê, em que passo e por quê, com a linha de código que causa isso.',
    alt: 'Óscar, um peixe óscar de corpo pérola com manchas laranja e pretas, de perfil',
    epigrafe: 'Óscar ({especie}), investigador do Statfish · Foto: {autor}, Pexels',
  },
  cifras: [
    ['250.000 usuários', 'de base, modificáveis, e o melhor é que todos cabem na sua janela de uso'],
    ['1 agente', 'lê o código, atribui perfis e probabilidades, e o motor sorteia'],
    ['Modelo determinista', 'sempre chegará ao mesmo resultado'],
  ],
  metodo: {
    titulo: 'Como funciona',
    entrada:
      'Uma execução passa por oito etapas, da sua pergunta ao relatório. O modelo de linguagem lê o código e descreve probabilidades. O sorteio e os números são do motor.',
    nota: 'Há mais uma etapa, opcional: se você tem contagens reais sem dados pessoais, {calibrar} corrige as premissas e mostra quanto cada número dependia delas.',
    pasos: [
      {
        quien: 'Você, no Claude Code',
        titulo: 'Você faz uma pergunta',
        texto: 'Dentro do seu repositório, você escreve o que quer saber. Não precisa de dados dos seus usuários.',
        detalle: 'Um repositório pequeno é lido por inteiro. Em um grande, primeiro as rotas, os formulários e os estilos.',
      },
      {
        quien: 'O Claude Code lê',
        titulo: 'Explora seu código por lotes',
        texto:
          'Um explorador por lote, em paralelo, percorre telas, formulários, estilos e configuração. Cada achado chega com seu arquivo:linha.',
        detalle: 'Sem citação não há regra: o que não traz evidência não entra no modelo.',
      },
      {
        quien: 'O motor une',
        titulo: 'Junta o que foi descoberto',
        texto:
          'Une os lotes em um mapa do seu produto: seus objetivos, suas telas, suas regras e com quem ele fala. Daí saem os perfis.',
        detalle: 'statfish evidencia verifica se cada citação continua válida no seu commit.',
      },
      {
        quien: 'O Claude Code declara, o motor calcula',
        titulo: 'Monta os perfis a partir do seu código',
        texto:
          'Cada perfil parte de uma base de nove traços, da idade à tela. A busca no seu código soma os que seu produto distingue.',
        detalle:
          'Cada traço sai de uma fonte pública, como o INE, o instituto de estatísticas do Chile, ou o StatCounter, ou de cinco estimativas independentes com faixa.',
      },
      {
        quien: 'O Claude Code revisa',
        titulo: 'Confere se cada pessoa faz sentido',
        texto:
          'O que seu código impede não acontece e o que é improvável fica com um teto, para que nenhuma pessoa simulada seja uma combinação impossível.',
        detalle:
          'Três revisores, cada um por conta própria, marcam combinações estranhas em uma amostra. Não mudam números: cada marca vira uma regra.',
      },
      {
        quien: 'O render mede, se seu site roda',
        titulo: 'Olha o que aparece em cada tela',
        texto:
          'Abre seu produto com o Playwright nos tamanhos que cobrem a maioria e mede quais botões aparecem, quais ficam tapados e quais ficam abaixo da dobra.',
        detalle: 'É opcional e pede permissão antes de instalar qualquer coisa. Sem render, encontrar um botão fica como uma premissa com faixa.',
      },
      {
        quien: 'O motor sorteia, sem LLM',
        titulo: 'Simula milhares de pessoas',
        texto:
          'A partir do seu código, o Claude Code traça o caminho de cada objetivo, e o motor sorteia com uma semente as pessoas que o percorrem. 250.000 pessoas custam 0 tokens.',
        detalle: 'Por dentro: uma rede bayesiana de perfis, P(perfil), e uma cadeia de Markov de uso, P(fluxo | perfil).',
      },
      {
        quien: 'O motor escreve, sem rede',
        titulo: 'Entrega o relatório',
        texto:
          'Fica no seu repositório, em HTML e Markdown, com duas planilhas e um manifesto. A mesma semente dá os mesmos bytes.',
        detalle: 'statfish reproducir recalcula a execução sem o Claude Code nem nenhum LLM.',
      },
    ],
  },
  vinetas: {
    ejemplo: 'exemplo',
    pregunta: {
      lugar: 'seu repositório',
      texto: 'Quem não consegue agendar?',
      sigue: '{orden} mede o repositório e divide sua leitura em lotes',
    },
    lotes: {
      modo: 'em paralelo',
      hallazgos: [
        'manutenção básica, plano premium e plano empresa',
        'a página inicial e o formulário, com seus botões',
        'ciclistas de Santiago e frotas de entrega',
        'o nome não aceita hífen nem apóstrofo',
        'abaixo de 768 px, o menu se recolhe',
      ],
      pie: 'Cada achado descreve seu produto, com a linha que o prova.',
    },
    descubrimientos: { pie: 'statfish evidencia: todas as citações continuam válidas no commit.' },
    perfil: {
      nombre: 'Perfil: celular ou tablet',
      base: 'A base: {n} traços, em sua combinação mais comum',
      rasgos: [
        ['Gênero', 'homem'],
        ['Idade', '18 a 29'],
        ['Nível socioeconômico', 'D'],
        ['Nível tecnológico', 'médio'],
        ['Localização', 'sul de Santiago'],
        ['Objetivo', 'manutenção básica'],
        ['Necessidade', 'urgência'],
        ['Dispositivo', 'celular'],
        ['Tela', '360 × 800'],
      ],
      sumados: 'O que a busca no seu código somou',
      rasgosSumados: [
        ['Quem pede', 'uma pessoa'],
        ['Nome com hífen ou apóstrofo', 'não'],
      ],
    },
    coherencia: {
      filas: [
        ['restrição', 'sem CNPJ, ninguém cota o plano empresa'],
        ['dependência', 'o objetivo depende do nível socioeconômico'],
        ['limite', 'com NSE D ou E, poucos buscam o plano premium'],
        ['revisores', 'vale o que dois de três marcam'],
      ],
      pie: 'Cada marca dos revisores vira uma destas regras.',
    },
    render: {
      filas: ['à vista', 'não aparece: fica dentro do menu', 'aparece, com pouco contraste'],
      pie: 'Daí sai P(encontra) de cada botão, na tela de cada pessoa.',
    },
    poblacion: {
      titulo: 'De cada {n} pessoas',
      semilla: 'semente {semilla}',
      pie: 'São medianas do exemplo. As faixas estão no relatório.',
    },
    carpeta: {
      archivos: [
        'o relatório, para ler',
        'o mesmo, em Markdown',
        'um perfil por linha',
        'uma pessoa por linha',
        'a impressão digital de cada arquivo',
      ],
      pie: 'statfish reproducir: 31 de 31 arquivos iguais byte a byte.',
    },
  },
  informe: {
    guia: 'O relatório',
    titulo: 'O que o relatório traz',
    entrada:
      'Uma execução de exemplo sobre a Taller Brisa, um site de teste. Os números são ilustrativos e não vêm de um caso real. O relatório diz quantos alcançam seu objetivo, quantos se perdem por causa do código e qual atrito pesa mais.',
    grafico: 'No exemplo, {p50} de cada 100 alcançam seu objetivo pelo caminho previsto (de {p5} a {p95})',
    leyenda:
      'Números por cada 100 pessoas que chegam. O ponto marca a mediana e a faixa, o intervalo provável (de p5 a p95).',
    desenlaces: {
      prevista: 'Consegue pelo caminho previsto',
      'otra-ruta': 'Consegue por outro caminho',
      'otro-objetivo': 'Termina em outro objetivo',
      'sin-nada': 'Sai sem nada',
      perdida: 'Perde-se por causa do código',
    },
    intervalo: '{p50}, de {p5} a {p95}',
    fricciones: 'Os atritos que mais pesam',
    friccion: '{p50} de cada 1.000 chegadas vão embora (de {p5} a {p95})',
    textosFricciones: {
      R4: 'Os botões dos planos têm pouco contraste.',
      R3: 'Abaixo de 768 px, o botão de agendar fica dentro do menu recolhido.',
    },
  },
  comparacion: {
    guia: 'A comparação',
    titulo: 'Por que não um enxame de agentes?',
    entrada:
      'Simuladores como o MiroFish dão um agente de linguagem a cada pessoa e o fazem decidir em cada rodada. O Statfish usa um só agente para ler o código e deixa o sorteio para um motor determinista.',
    columnas: ['Aspecto', 'Enxame de agentes', 'Statfish'],
    filas: [
      ['Quem decide cada passo', 'Um agente de linguagem por pessoa, em cada rodada', 'Uma cadeia de uso sorteada com semente, e o agente só lê o código'],
      ['O custo cresce com', 'Pessoas vezes rodadas', 'O tamanho do código, e a população custa 0 tokens'],
      ['Duas execuções iguais', 'Dão resultados diferentes', 'Dão os mesmos bytes'],
      ['Probabilidades', 'Não as declara', 'Explícitas, com seu intervalo'],
      ['De onde sai um achado', 'Das respostas dos agentes', 'De uma linha do código, com arquivo:linha'],
      ['Interação entre usuários', 'Sim, opinião e contágio', 'O boca a boca entre quem chega, com sua fórmula e seu intervalo'],
    ],
    nota: 'Com o Claude Sonnet 5.5, a análise de viabilidade do projeto estima cerca de US$ 52 para um enxame de 100 agentes durante 40 rodadas, e cerca de US$ 2,8 para uma execução do Statfish sobre um repositório médio. São estimativas, não medições.',
  },
  preguntas: {
    titulo: 'Perguntas',
    lista: [
      [
        'Preciso de dados dos meus usuários?',
        'Não. O Statfish parte de priors com faixa e de âncoras públicas, como a distribuição de telas por dispositivo. Se você tem contagens reais, /statfish:calibrar as incorpora sem dados pessoais.',
      ],
      [
        'Meu código sai da minha máquina?',
        'Quem o lê é o Claude Code, como em qualquer outra tarefa da sua sessão. O motor que sorteia e calcula roda na sua máquina, em Python e sem rede.',
      ],
      [
        'Os números são uma previsão?',
        'Não. São priors com intervalo, calculados a partir do código. Servem para ordenar os atritos e comparar correções, não para prever vendas.',
      ],
      [
        'O que ele não faz?',
        'Não simula conversas entre usuários. O boca a boca entra como um modelo com premissas declaradas: cada pessoa pode contar como se saiu a quem chega depois, e o relatório diz quanto isso muda o resultado.',
      ],
      [
        'Do que preciso para executá-lo?',
        'Claude Code com plugins e Python 3.11 ou mais recente. O render das telas é opcional: usa Node 18 ou mais recente com Playwright, e o skill pede confirmação antes de instalá-lo.',
      ],
    ],
  },
  noEncontrada: {
    titulo: 'Página não encontrada',
    texto: 'O endereço que você procura não existe. {volver}.',
    volver: 'Voltar ao início',
  },
  documentacion: {
    titulo: 'Documentação',
    bajada:
      'Tudo o que você precisa para instalar o Statfish, executá-lo no seu repositório, ler o relatório e resolver o que der errado.',
    indice: 'Índice',
    nombreIndice: 'Índice da documentação',
    rotulos: { terminal: 'Terminal', salida: 'Saída' },
    grupos: { empezar: 'Começar', usar: 'Usar', referencia: 'Referência', proyecto: 'Projeto' },
    secciones: {
      'que-es': 'O que é',
      instalar: 'Instalar',
      'primera-corrida': 'Sua primeira execução',
      skills: 'Skills e agentes',
      etapas: 'Etapas e pasta',
      'leer-informe': 'Ler o relatório',
      render: 'Render das telas',
      reproducir: 'Reproduzir e comparar',
      calibrar: 'Calibrar',
      problemas: 'Problemas frequentes',
      comandos: 'Comandos',
      modelo: 'modelo.toml',
      expresiones: 'Expressões',
      comprobacion: 'Verificar atritos',
      informe: 'Relatório e marcadores',
      formulas: 'Fórmulas',
      metodo: 'Método',
      fuentes: 'Fontes',
      limites: 'Privacidade e limites',
      ampliar: 'Ampliar e licença',
      glosario: 'Glossário',
    },
  },
}
