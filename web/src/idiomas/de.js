/** Los textos del sitio en alemán. La forma y lo que va entre llaves están explicados en es.js. */
export default {
  paginas: {
    '/': {
      titulo: 'Statfish: Simuliere deine Nutzer aus dem Code',
      descripcion:
        'Plugin für Claude Code, das dein Repo liest und Tausende Nutzer simuliert: wer woran scheitert, bei welchem Schritt und warum, in reproduzierbaren Zahlen.',
    },
    '/documentacion': {
      titulo: 'Statfish-Dokumentation: Installation und Referenz',
      descripcion:
        'Installiere Statfish in Claude Code, starte deinen ersten Lauf, lies den Bericht und löse Probleme. Mit allen Befehlen, dem Modellformat und den Formeln.',
    },
    '/404': {
      titulo: 'Seite nicht gefunden — Statfish',
      descripcion: 'Die gesuchte Seite gibt es nicht.',
    },
  },
  altImagen:
    'Óscar, der orange- und perlfarbene Pfauenaugenbuntbarsch, der für Statfish ermittelt, vor schwarzem Hintergrund neben dem Namen des Plugins',
  enlaceExterno: ' (öffnet in einem neuen Tab)',
  saltar: 'Zum Inhalt springen',
  navegacion: {
    nombre: 'Hauptnavigation',
    metodo: 'So geht’s',
    informe: 'Bericht',
    enjambre: 'Vergleich',
    preguntas: 'Fragen',
    documentacion: 'Dokumentation',
    instalar: 'Installieren',
    tema: 'Helles Design',
    idioma: 'Sprache',
  },
  copiar: {
    boton: 'Kopieren',
    comando: ': Befehl {n}',
    codigo: ': der Code',
    hecho: 'Kopiert',
    fallo: 'Markiert',
    avisoHecho: 'In die Zwischenablage kopiert.',
    avisoFallo: 'Kopieren nicht möglich. Der Code ist jetzt markiert.',
  },
  pie: {
    titulo: 'Hol Óscar\nin dein\nRepo',
    alt: 'Ein Pfauenaugenbuntbarsch in Naturfarbe, grau mit oranger Marmorierung, der aus der Ecke hereinschwimmt und das Ende des Titels verdeckt',
    credito:
      'Foto: ein Pfauenaugenbuntbarsch in Naturfarbe, von {autor} auf Wikimedia Commons, unter der Lizenz {licencia}. Schatten aus der Originalfassung von 2006 wiederhergestellt, mit Real-ESRGAN vergrößert, im Detail geschärft und freigestellt.',
    codigo: 'Code auf GitHub',
  },
  ficha: {
    titulo: 'Installieren und nutzen',
    version: 'Version {version}',
    uso: 'Wer schafft es nicht, Kontakt aufzunehmen, bei welchem Schritt und warum?',
    pie: 'Die ersten beiden kommen ins Terminal, der dritte in Claude Code innerhalb deines Repos. Benötigt Python 3.11 oder neuer. {documentacion}. {codigo}',
    documentacion: 'Lies die Dokumentation',
    codigo: 'Code auf GitHub ansehen',
  },
  portada: {
    guia: 'Start',
    titulo: 'Simuliere Tausende Nutzer aus deinem Code, auf einen Schlag.',
    bajada:
      'Ein Plugin für Claude Code, das dein Repository liest und Tausende Menschen bei der Nutzung deines Produkts simuliert: wer woran scheitert, bei welchem Schritt und warum, mit der Codezeile, die es verursacht.',
    alt: 'Óscar, ein Pfauenaugenbuntbarsch mit perlfarbenem Körper, oranger Marmorierung und schwarzen Flecken, im Profil',
    epigrafe: 'Óscar ({especie}), Ermittler bei Statfish · Foto: {autor}, Pexels',
  },
  cifras: [
    ['250.000 Nutzer', 'als Basis, anpassbar, und das Beste: Sie passen alle in dein Nutzungsfenster'],
    ['1 Agent', 'liest den Code, vergibt Profile und Wahrscheinlichkeiten, und die Engine zieht'],
    ['Determi\u00ADnistisches Modell', 'es kommt immer zum selben Ergebnis'],
  ],
  metodo: {
    titulo: 'So funktioniert es',
    entrada:
      'Ein Lauf durchläuft acht Etappen, von deiner Frage bis zum Bericht. Das Sprachmodell liest den Code und beschreibt Wahrscheinlichkeiten. Die Ziehung und die Zahlen stammen von der Engine.',
    nota: 'Es gibt noch eine weitere, optionale Etappe: Wenn du echte Zählungen ohne personenbezogene Daten hast, korrigiert {calibrar} die Annahmen und zeigt, wie stark jede Zahl davon abhing.',
    pasos: [
      {
        quien: 'Du, in Claude Code',
        titulo: 'Du stellst eine Frage',
        texto: 'In deinem Repository schreibst du, was du wissen willst. Daten deiner Nutzer brauchst du nicht.',
        detalle: 'Ein kleines Repository wird ganz gelesen. In einem großen kommen zuerst Routen, Formulare und Styles.',
      },
      {
        quien: 'Claude Code liest',
        titulo: 'Es erkundet deinen Code in Batches',
        texto:
          'Ein Explorer pro Batch geht parallel durch Bildschirme, Formulare, Styles und Konfiguration. Jeder Befund kommt mit seiner Datei:Zeile.',
        detalle: 'Ohne Fundstelle keine Regel: Was keinen Beleg mitbringt, kommt nicht ins Modell.',
      },
      {
        quien: 'Die Engine führt zusammen',
        titulo: 'Sie bündelt das Entdeckte',
        texto:
          'Sie führt die Batches zu einer Karte deines Produkts zusammen: seine Ziele, seine Bildschirme, seine Regeln und wen es anspricht. Daraus entstehen die Profile.',
        detalle: 'statfish evidencia prüft, ob jede Fundstelle in deinem Commit noch gültig ist.',
      },
      {
        quien: 'Claude Code deklariert, die Engine rechnet',
        titulo: 'Sie baut die Profile aus deinem Code',
        texto:
          'Jedes Profil beginnt mit einer Basis von neun Merkmalen, vom Alter bis zum Bildschirm. Die Suche in deinem Code ergänzt jene, die dein Produkt unterscheidet.',
        detalle:
          'Jedes Merkmal stammt aus einer öffentlichen Quelle, etwa dem chilenischen Statistikamt INE oder StatCounter, oder aus fünf unabhängigen Schätzungen mit Spanne.',
      },
      {
        quien: 'Claude Code prüft',
        titulo: 'Es prüft, ob jede Person Sinn ergibt',
        texto:
          'Was dein Code verhindert, passiert nicht, und Unwahrscheinliches wird gedeckelt, damit keine simulierte Person eine unmögliche Kombination ist.',
        detalle:
          'Drei Prüfer markieren unabhängig voneinander seltsame Kombinationen in einer Stichprobe. Sie ändern keine Zahlen: Jede Markierung wird zu einer Regel.',
      },
      {
        quien: 'Das Rendering misst, wenn deine Website läuft',
        titulo: 'Es schaut, was auf jedem Bildschirm zu sehen ist',
        texto:
          'Es öffnet dein Produkt mit Playwright in den Größen, die die Mehrheit abdecken, und misst, welche Buttons zu sehen sind, welche verdeckt werden und welche erst nach dem Scrollen erscheinen.',
        detalle: 'Es ist optional und fragt um Erlaubnis, bevor es etwas installiert. Ohne Rendering bleibt das Finden eines Buttons eine Annahme mit Spanne.',
      },
      {
        quien: 'Die Engine zieht, ohne LLM',
        titulo: 'Sie simuliert Tausende Menschen',
        texto:
          'Aus deinem Code zeichnet Claude Code den Weg zu jedem Ziel nach, und die Engine zieht mit einem Seed die Menschen, die ihn gehen. 250.000 Menschen kosten 0 Token.',
        detalle: 'Unter der Haube: ein Bayes-Netz der Profile, P(Profil), und eine Markow-Kette der Nutzung, P(Ablauf | Profil).',
      },
      {
        quien: 'Die Engine schreibt, ohne Netzwerk',
        titulo: 'Sie übergibt dir den Bericht',
        texto:
          'Er bleibt in deinem Repository, in HTML und Markdown, mit zwei Tabellen und einem Manifest. Derselbe Seed ergibt dieselben Bytes.',
        detalle: 'statfish reproducir berechnet den Lauf neu, ohne Claude Code und ohne LLM.',
      },
    ],
  },
  vinetas: {
    ejemplo: 'Beispiel',
    pregunta: {
      lugar: 'dein Repository',
      texto: 'Wer schafft es nicht zu buchen?',
      sigue: '{orden} vermisst das Repository und teilt das Lesen in Batches auf',
    },
    lotes: {
      modo: 'parallel',
      hallazgos: [
        'Basiswartung, Premium-Tarif und Firmentarif',
        'die Startseite und das Formular mit ihren Buttons',
        'Radfahrende in Santiago und Lieferflotten',
        'der Name erlaubt weder Bindestrich noch Apostroph',
        'unter 768 px klappt das Menü ein',
      ],
      pie: 'Jeder Befund beschreibt dein Produkt, mit der Zeile, die ihn belegt.',
    },
    descubrimientos: { pie: 'statfish evidencia: alle Fundstellen sind im Commit noch gültig.' },
    perfil: {
      nombre: 'Profil: Handy oder Tablet',
      base: 'Die Basis: {n} Merkmale in ihrer häufigsten Kombination',
      rasgos: [
        ['Geschlecht', 'männlich'],
        ['Alter', '18 bis 29'],
        ['Sozioökonomischer Status', 'D'],
        ['Technikkenntnis', 'mittel'],
        ['Ort', 'Süden von Santiago'],
        ['Ziel', 'Basiswartung'],
        ['Bedürfnis', 'Dringlichkeit'],
        ['Gerät', 'Handy'],
        ['Bildschirm', '360 × 800'],
      ],
      sumados: 'Was die Suche in deinem Code ergänzt hat',
      rasgosSumados: [
        ['Wer anfragt', 'eine Privatperson'],
        ['Name mit Bindestrich oder Apostroph', 'nein'],
      ],
    },
    coherencia: {
      filas: [
        ['Bedingung', 'ohne Steuernummer der Firma fragt niemand den Firmentarif an'],
        ['Abhängigkeit', 'das Ziel hängt vom sozioökonomischen Status ab'],
        ['Schranke', 'bei SES D oder E suchen wenige den Premium-Tarif'],
        ['Prüfer', 'es zählt, was zwei von drei markieren'],
      ],
      pie: 'Jede Markierung der Prüfer wird zu einer dieser Regeln.',
    },
    render: {
      filas: ['gut sichtbar', 'nicht sichtbar: Er steckt im Menü', 'sichtbar, mit wenig Kontrast'],
      pie: 'Daraus ergibt sich P(findet) für jeden Button, auf dem Bildschirm jeder Person.',
    },
    poblacion: {
      titulo: 'Von je {n} Menschen',
      semilla: 'Seed {semilla}',
      pie: 'Das sind Mediane des Beispiels. Die Spannen stehen im Bericht.',
    },
    carpeta: {
      archivos: [
        'der Bericht, zum Lesen',
        'derselbe, in Markdown',
        'ein Profil pro Zeile',
        'eine Person pro Zeile',
        'der Fingerabdruck jeder Datei',
      ],
      pie: 'statfish reproducir: 31 von 31 Dateien Byte für Byte gleich.',
    },
  },
  informe: {
    guia: 'Der Bericht',
    titulo: 'Was im Bericht steht',
    entrada:
      'Ein Beispiellauf mit Taller Brisa, einer Testwebsite. Die Zahlen dienen der Anschauung und stammen nicht aus einem echten Fall. Der Bericht sagt, wie viele ihr Ziel erreichen, wie viele durch den Code verloren gehen und welcher Reibungspunkt am schwersten wiegt.',
    grafico: 'Im Beispiel erreichen {p50} von 100 ihr Ziel auf dem vorgesehenen Weg (von {p5} bis {p95})',
    leyenda:
      'Zahlen je 100 Menschen, die ankommen. Der Punkt zeigt den Median, das Band die wahrscheinliche Spanne (von p5 bis p95).',
    desenlaces: {
      prevista: 'Schafft es wie vorgesehen',
      'otra-ruta': 'Schafft es anders',
      'otro-objetivo': 'Landet bei anderem Ziel',
      'sin-nada': 'Geht ohne Ergebnis',
      perdida: 'Verloren durch den Code',
    },
    intervalo: '{p50}, von {p5} bis {p95}',
    fricciones: 'Die größten Reibungspunkte',
    friccion: '{p50} von 1.000 Besuchen brechen ab (von {p5} bis {p95})',
    textosFricciones: {
      R4: 'Die Buttons der Tarife haben wenig Kontrast.',
      R3: 'Unter 768 px steckt der Buchungsbutton im eingeklappten Menü.',
    },
  },
  comparacion: {
    guia: 'Der Vergleich',
    titulo: 'Warum kein Schwarm von Agenten?',
    entrada:
      'Simulatoren wie MiroFish geben jeder Person einen Sprachagenten und lassen ihn in jeder Runde entscheiden. Statfish nutzt einen einzigen Agenten, um den Code zu lesen, und überlässt die Ziehung einer deterministischen Engine.',
    columnas: ['Aspekt', 'Schwarm von Agenten', 'Statfish'],
    filas: [
      ['Wer jeden Schritt entscheidet', 'Ein Sprachagent pro Person, in jeder Runde', 'Eine mit Seed gezogene Nutzungskette, der Agent liest nur den Code'],
      ['Die Kosten wachsen mit', 'Personen mal Runden', 'Der Größe des Codes, und die Population kostet 0 Token'],
      ['Zwei gleiche Läufe', 'Ergeben verschiedene Resultate', 'Ergeben dieselben Bytes'],
      ['Wahrscheinlichkeiten', 'Er gibt sie nicht an', 'Explizit, mit ihrem Intervall'],
      ['Woher ein Befund kommt', 'Aus den Antworten der Agenten', 'Aus einer Codezeile, mit Datei:Zeile'],
      ['Interaktion zwischen Nutzern', 'Ja, Meinung und Ansteckung', 'Mundpropaganda unter denen, die ankommen, mit Formel und Intervall'],
    ],
    nota: 'Mit Claude Sonnet 5.5 schätzt die Machbarkeitsanalyse des Projekts etwa 52 US$ für einen Schwarm von 100 Agenten über 40 Runden und etwa 2,8 US$ für einen Statfish-Lauf mit einem mittelgroßen Repository. Das sind Schätzungen, keine Messungen.',
  },
  preguntas: {
    titulo: 'Fragen',
    lista: [
      [
        'Brauche ich Daten meiner Nutzer?',
        'Nein. Statfish geht von Priors mit Spanne und von öffentlichen Ankern aus, etwa der Verteilung der Bildschirme je Gerät. Wenn du echte Zählungen hast, bezieht /statfish:calibrar sie ohne personenbezogene Daten ein.',
      ],
      [
        'Verlässt mein Code meinen Rechner?',
        'Claude Code liest ihn, wie bei jeder anderen Aufgabe deiner Sitzung. Die Engine, die zieht und rechnet, läuft auf deinem Rechner, in Python und ohne Netzwerk.',
      ],
      [
        'Sind die Zahlen eine Prognose?',
        'Nein. Es sind Priors mit Intervall, aus dem Code berechnet. Sie helfen, Reibungspunkte zu ordnen und Korrekturen zu vergleichen, nicht, Umsätze vorherzusagen.',
      ],
      [
        'Was macht es nicht?',
        'Es simuliert keine Gespräche zwischen Nutzern. Mundpropaganda geht als Modell mit offengelegten Annahmen ein: Jede Person kann denen, die später kommen, erzählen, wie es ihr ergangen ist, und der Bericht sagt, wie sehr das Ergebnis sich dadurch ändert.',
      ],
      [
        'Was brauche ich, um es auszuführen?',
        'Claude Code mit Plugins und Python 3.11 oder neuer. Das Rendering der Bildschirme ist optional: Es nutzt Node 18 oder neuer mit Playwright, und der Skill fragt nach, bevor er es installiert.',
      ],
    ],
  },
  noEncontrada: {
    titulo: 'Seite nicht gefunden',
    texto: 'Die gesuchte Adresse gibt es nicht. {volver}.',
    volver: 'Zurück zur Startseite',
  },
  documentacion: {
    titulo: 'Dokumentation',
    bajada:
      'Alles, was du brauchst, um Statfish zu installieren, es in deinem Repository auszuführen, den Bericht zu lesen und zu lösen, was schiefgeht.',
    indice: 'Inhalt',
    nombreIndice: 'Inhalt der Dokumentation',
    rotulos: { terminal: 'Terminal', salida: 'Ausgabe' },
    grupos: { empezar: 'Einstieg', usar: 'Nutzen', referencia: 'Referenz', proyecto: 'Projekt' },
    secciones: {
      'que-es': 'Was es ist',
      instalar: 'Installieren',
      'primera-corrida': 'Dein erster Lauf',
      skills: 'Skills und Agenten',
      etapas: 'Etappen und Ordner',
      'leer-informe': 'Den Bericht lesen',
      render: 'Rendering',
      reproducir: 'Reproduzieren',
      calibrar: 'Kalibrieren',
      problemas: 'Häufige Probleme',
      comandos: 'Befehle',
      modelo: 'modelo.toml',
      expresiones: 'Ausdrücke',
      comprobacion: 'Reibungspunkte prüfen',
      informe: 'Bericht und Marker',
      formulas: 'Formeln',
      metodo: 'Methode',
      fuentes: 'Quellen',
      limites: 'Datenschutz, Grenzen',
      ampliar: 'Erweitern und Lizenz',
      glosario: 'Glossar',
    },
  },
}
