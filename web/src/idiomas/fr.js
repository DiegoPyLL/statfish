/** Los textos del sitio en francés. La forma y lo que va entre llaves están explicados en es.js. */
export default {
  paginas: {
    '/': {
      titulo: 'Statfish : simulez vos utilisateurs à partir du code',
      descripcion:
        'Plugin Claude Code qui lit votre dépôt et simule des milliers d’utilisateurs : qui échoue à quoi, à quelle étape et pourquoi, en chiffres reproductibles.',
    },
    '/documentacion': {
      titulo: 'Documentation de Statfish : installation et référence',
      descripcion:
        'Installez Statfish dans Claude Code, lancez une première exécution et lisez le rapport. Avec les commandes, le format du modèle et toutes les formules.',
    },
    '/404': {
      titulo: 'Page introuvable — Statfish',
      descripcion: 'La page que vous cherchez n’existe pas.',
    },
  },
  altImagen:
    'Óscar, le poisson oscar orange et perle qui enquête pour Statfish, sur fond noir à côté du nom du plugin',
  enlaceExterno: ' (s’ouvre dans un nouvel onglet)',
  saltar: 'Aller au contenu',
  navegacion: {
    nombre: 'Principale',
    metodo: 'Fonctionnement',
    informe: 'Rapport',
    enjambre: 'Comparaison',
    preguntas: 'Questions',
    documentacion: 'Documentation',
    instalar: 'Installer',
    tema: 'Thème clair',
    idioma: 'Langue',
  },
  copiar: {
    boton: 'Copier',
    comando: ' la commande {n}',
    codigo: ' le code',
    hecho: 'Copié',
    fallo: 'À sélectionner',
    avisoHecho: 'Copié dans le presse-papiers.',
    avisoFallo: 'Copie impossible. Le code est maintenant sélectionné.',
  },
  pie: {
    titulo: 'Confiez\nvotre code\nà Óscar',
    alt: 'Un poisson oscar de couleur naturelle, gris marbré d’orange, qui entre par le coin et cache la fin du titre',
    credito:
      'Photo : un oscar de couleur naturelle, par {autor} sur Wikimedia Commons, sous licence {licencia}. Ombres récupérées de la version originale de 2006, agrandie avec Real-ESRGAN, détail accentué et fond supprimé.',
    codigo: 'Code sur GitHub',
  },
  ficha: {
    titulo: 'Installer et utiliser',
    version: 'Version {version}',
    uso: 'Qui n’arrive pas à nous contacter, à quelle étape et pourquoi ?',
    pie: 'Les deux premières vont dans le terminal et la troisième, dans Claude Code à l’intérieur de votre dépôt. Nécessite Python 3.11 ou plus récent. {documentacion}. {codigo}',
    documentacion: 'Lisez la documentation',
    codigo: 'Voir le code sur GitHub',
  },
  portada: {
    guia: 'Accueil',
    titulo: 'Simulez des milliers d’utilisateurs à partir de votre code, d’un coup.',
    bajada:
      'Un plugin Claude Code qui lit votre dépôt et simule des milliers de personnes utilisant votre produit : qui échoue à quoi, à quelle étape et pourquoi, avec la ligne de code en cause.',
    alt: 'Óscar, un poisson oscar au corps perle marbré d’orange et taché de noir, de profil',
    epigrafe: 'Óscar ({especie}), enquêteur chez Statfish · Photo : {autor}, Pexels',
  },
  cifras: [
    ['250 000 utilisateurs', 'par défaut, modifiables, et le mieux, c’est qu’ils tiennent tous dans votre fenêtre d’utilisation'],
    ['1 agent', 'lit le code, attribue profils et probabilités, et le moteur tire au sort'],
    ['Modèle déterministe', 'il arrivera toujours au même résultat'],
  ],
  metodo: {
    titulo: 'Comment ça marche',
    entrada:
      'Une exécution passe par huit étapes, de votre question au rapport. Le modèle de langage lit le code et décrit des probabilités. Le tirage et les chiffres viennent du moteur.',
    nota: 'Il y a une étape de plus, facultative : si vous avez des comptages réels sans données personnelles, {calibrar} corrige les suppositions et montre à quel point chaque chiffre en dépendait.',
    pasos: [
      {
        quien: 'Vous, dans Claude Code',
        titulo: 'Vous posez une question',
        texto: 'Dans votre dépôt, vous écrivez ce que vous voulez savoir. Pas besoin de données sur vos utilisateurs.',
        detalle: 'Un petit dépôt est lu en entier. Dans un grand, d’abord les routes, les formulaires et les styles.',
      },
      {
        quien: 'Claude Code lit',
        titulo: 'Il explore votre code par lots',
        texto:
          'Un explorateur par lot, en parallèle, parcourt écrans, formulaires, styles et configuration. Chaque constat arrive avec son fichier:ligne.',
        detalle: 'Sans citation, pas de règle : ce qui n’apporte pas de preuve n’entre pas dans le modèle.',
      },
      {
        quien: 'Le moteur réunit',
        titulo: 'Il rassemble les découvertes',
        texto:
          'Il réunit les lots en une carte de votre produit : ses objectifs, ses écrans, ses règles et à qui il s’adresse. Les profils en découlent.',
        detalle: 'statfish evidencia vérifie que chaque citation est toujours valable dans votre commit.',
      },
      {
        quien: 'Claude Code déclare, le moteur calcule',
        titulo: 'Il bâtit les profils à partir de votre code',
        texto:
          'Chaque profil part d’une base de neuf traits, de l’âge à l’écran. La recherche dans votre code y ajoute ceux que votre produit distingue.',
        detalle:
          'Chaque trait vient d’une source publique, comme l’INE, l’institut statistique du Chili, ou StatCounter, ou de cinq estimations indépendantes avec leur plage.',
      },
      {
        quien: 'Claude Code relit',
        titulo: 'Il vérifie que chaque personne tient debout',
        texto:
          'Ce que votre code empêche n’arrive pas et l’improbable est plafonné, pour qu’aucune personne simulée ne soit une combinaison impossible.',
        detalle:
          'Trois relecteurs, chacun de son côté, signalent les combinaisons étranges d’un échantillon. Ils ne changent aucun chiffre : chaque signalement devient une règle.',
      },
      {
        quien: 'Le rendu mesure, si votre site tourne',
        titulo: 'Il regarde ce qui se voit sur chaque écran',
        texto:
          'Il ouvre votre produit avec Playwright dans les tailles qui couvrent la majorité et mesure quels boutons se voient, lesquels sont masqués et lesquels passent sous la ligne de flottaison.',
        detalle: 'C’est facultatif et il demande la permission avant d’installer quoi que ce soit. Sans rendu, trouver un bouton reste une supposition avec une plage.',
      },
      {
        quien: 'Le moteur tire au sort, sans LLM',
        titulo: 'Il simule des milliers de personnes',
        texto:
          'À partir de votre code, Claude Code trace le chemin de chaque objectif, et le moteur tire au sort, avec une graine, les personnes qui le parcourent. 250 000 personnes coûtent 0 token.',
        detalle: 'Sous le capot : un réseau bayésien de profils, P(profil), et une chaîne de Markov d’usage, P(parcours | profil).',
      },
      {
        quien: 'Le moteur écrit, sans réseau',
        titulo: 'Il vous remet le rapport',
        texto:
          'Il reste dans votre dépôt, en HTML et en Markdown, avec deux feuilles de calcul et un manifeste. La même graine donne les mêmes octets.',
        detalle: 'statfish reproducir recalcule l’exécution sans Claude Code ni aucun LLM.',
      },
    ],
  },
  vinetas: {
    ejemplo: 'exemple',
    pregunta: {
      lugar: 'votre dépôt',
      texto: 'Qui n’arrive pas à réserver ?',
      sigue: '{orden} mesure le dépôt et répartit sa lecture en lots',
    },
    lotes: {
      modo: 'en parallèle',
      hallazgos: [
        'entretien de base, formule premium et formule entreprise',
        'la page d’accueil et le formulaire, avec leurs boutons',
        'cyclistes de Santiago et flottes de livraison',
        'le nom n’accepte ni trait d’union ni apostrophe',
        'sous 768 px, le menu se replie',
      ],
      pie: 'Chaque constat décrit votre produit, avec la ligne qui le prouve.',
    },
    descubrimientos: { pie: 'statfish evidencia : toutes les citations sont toujours valables dans le commit.' },
    perfil: {
      nombre: 'Profil : téléphone ou tablette',
      base: 'La base : {n} traits, dans leur combinaison la plus courante',
      rasgos: [
        ['Genre', 'homme'],
        ['Âge', '18 à 29'],
        ['Niveau socio-économique', 'D'],
        ['Aisance numérique', 'moyenne'],
        ['Lieu', 'sud de Santiago'],
        ['Objectif', 'entretien de base'],
        ['Besoin', 'urgence'],
        ['Appareil', 'téléphone'],
        ['Écran', '360 × 800'],
      ],
      sumados: 'Ce que la recherche dans votre code a ajouté',
      rasgosSumados: [
        ['Qui demande', 'un particulier'],
        ['Nom avec trait d’union ou apostrophe', 'non'],
      ],
    },
    coherencia: {
      filas: [
        ['contrainte', 'sans numéro d’entreprise, personne ne demande de devis pour la formule entreprise'],
        ['dépendance', 'l’objectif dépend du niveau socio-économique'],
        ['borne', 'avec un NSE D ou E, peu cherchent la formule premium'],
        ['relecteurs', 'compte ce que signalent deux sur trois'],
      ],
      pie: 'Chaque signalement des relecteurs devient l’une de ces règles.',
    },
    render: {
      filas: ['bien visible', 'ne se voit pas : il reste dans le menu', 'se voit, avec peu de contraste'],
      pie: 'De là vient P(trouve) pour chaque bouton, sur l’écran de chaque personne.',
    },
    poblacion: {
      titulo: 'Sur {n} personnes',
      semilla: 'graine {semilla}',
      pie: 'Ce sont les médianes de l’exemple. Les plages sont dans le rapport.',
    },
    carpeta: {
      archivos: [
        'le rapport, à lire',
        'le même, en Markdown',
        'un profil par ligne',
        'une personne par ligne',
        'l’empreinte de chaque fichier',
      ],
      pie: 'statfish reproducir : 31 fichiers sur 31 identiques octet par octet.',
    },
  },
  informe: {
    guia: 'Le rapport',
    titulo: 'Ce que dit le rapport',
    entrada:
      'Une exécution d’exemple sur Taller Brisa, un site de test. Les chiffres sont illustratifs et ne viennent pas d’un cas réel. Le rapport dit combien atteignent leur objectif, combien se perdent à cause du code et quelle friction pèse le plus.',
    grafico: 'Dans l’exemple, {p50} sur 100 atteignent leur objectif par le parcours prévu (de {p5} à {p95})',
    leyenda:
      'Chiffres pour 100 personnes qui arrivent. Le point marque la médiane et la bande, la plage probable (de p5 à p95).',
    desenlaces: {
      prevista: 'Par le parcours prévu',
      'otra-ruta': 'Par un autre parcours',
      'otro-objetivo': 'Vers un autre objectif',
      'sin-nada': 'Repart sans rien',
      perdida: 'Perdu à cause du code',
    },
    intervalo: '{p50}, de {p5} à {p95}',
    fricciones: 'Les frictions qui pèsent le plus',
    friccion: '{p50} arrivées sur 1 000 repartent (de {p5} à {p95})',
    textosFricciones: {
      R4: 'Les boutons des formules manquent de contraste.',
      R3: 'Sous 768 px, le bouton de réservation reste dans le menu replié.',
    },
  },
  comparacion: {
    guia: 'La comparaison',
    titulo: 'Pourquoi pas un essaim d’agents ?',
    entrada:
      'Des simulateurs comme MiroFish donnent un agent de langage à chaque personne et le font décider à chaque tour. Statfish utilise un seul agent pour lire le code et laisse le tirage à un moteur déterministe.',
    columnas: ['Aspect', 'Essaim d’agents', 'Statfish'],
    filas: [
      ['Qui décide de chaque étape', 'Un agent de langage par personne, à chaque tour', 'Une chaîne d’usage tirée avec une graine, et l’agent ne fait que lire le code'],
      ['Le coût augmente avec', 'Les personnes multipliées par les tours', 'La taille du code, et la population coûte 0 token'],
      ['Deux exécutions identiques', 'Donnent des résultats différents', 'Donnent les mêmes octets'],
      ['Probabilités', 'Il ne les déclare pas', 'Explicites, avec leur intervalle'],
      ['D’où vient un constat', 'Des réponses des agents', 'D’une ligne du code, avec fichier:ligne'],
      ['Interaction entre utilisateurs', 'Oui, opinion et contagion', 'Le bouche-à-oreille entre ceux qui arrivent, avec sa formule et son intervalle'],
    ],
    nota: 'Avec Claude Sonnet 5.5, l’analyse de faisabilité du projet estime à environ 52 US$ un essaim de 100 agents pendant 40 tours, et à environ 2,8 US$ une exécution de Statfish sur un dépôt moyen. Ce sont des estimations, pas des mesures.',
  },
  preguntas: {
    titulo: 'Questions',
    lista: [
      [
        'Ai-je besoin de données sur mes utilisateurs ?',
        'Non. Statfish part d’a priori avec une plage et d’ancres publiques, comme la répartition des écrans par appareil. Si vous avez des comptages réels, /statfish:calibrar les intègre sans données personnelles.',
      ],
      [
        'Mon code quitte-t-il ma machine ?',
        'C’est Claude Code qui le lit, comme pour toute autre tâche de votre session. Le moteur qui tire au sort et calcule tourne sur votre machine, en Python et sans réseau.',
      ],
      [
        'Les chiffres sont-ils une prévision ?',
        'Non. Ce sont des a priori avec un intervalle, calculés à partir du code. Ils servent à classer les frictions et à comparer des correctifs, pas à prédire des ventes.',
      ],
      [
        'Que ne fait-il pas ?',
        'Il ne simule pas de conversations entre utilisateurs. Le bouche-à-oreille entre comme un modèle aux suppositions déclarées : chaque personne peut raconter son expérience à ceux qui arrivent après, et le rapport dit de combien le résultat change.',
      ],
      [
        'De quoi ai-je besoin pour le lancer ?',
        'Claude Code avec les plugins et Python 3.11 ou plus récent. Le rendu des écrans est facultatif : il utilise Node 18 ou plus récent avec Playwright, et le skill demande confirmation avant de l’installer.',
      ],
    ],
  },
  noEncontrada: {
    titulo: 'Page introuvable',
    texto: 'L’adresse que vous cherchez n’existe pas. {volver}.',
    volver: 'Retour à l’accueil',
  },
  documentacion: {
    titulo: 'Documentation',
    bajada:
      'Tout ce qu’il vous faut pour installer Statfish, le lancer sur votre dépôt, lire le rapport et régler ce qui tourne mal.',
    indice: 'Sommaire',
    nombreIndice: 'Sommaire de la documentation',
    rotulos: { terminal: 'Terminal', salida: 'Sortie' },
    grupos: { empezar: 'Démarrer', usar: 'Utiliser', referencia: 'Référence', proyecto: 'Projet' },
    secciones: {
      'que-es': 'Présentation',
      instalar: 'Installer',
      'primera-corrida': 'Votre première exécution',
      skills: 'Skills et agents',
      etapas: 'Étapes et dossier',
      'leer-informe': 'Lire le rapport',
      render: 'Rendu des écrans',
      reproducir: 'Reproduire et comparer',
      calibrar: 'Calibrer',
      problemas: 'Problèmes fréquents',
      comandos: 'Commandes',
      modelo: 'modelo.toml',
      expresiones: 'Expressions',
      comprobacion: 'Vérifier les frictions',
      informe: 'Rapport et marqueurs',
      formulas: 'Formules',
      metodo: 'Méthode',
      fuentes: 'Sources',
      limites: 'Vie privée et limites',
      ampliar: 'Étendre et licence',
      glosario: 'Glossaire',
    },
  },
}
