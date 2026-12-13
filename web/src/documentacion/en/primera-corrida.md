# Your first run

## Before you start

- Open Claude Code at the root of your product’s repository.
- **Commit your changes.** The evidence is tied to a commit, and with loose changes the citations may stop matching.
- Think of a single flow. A narrow question gives a smaller model and a clearer report.

## Ask the question

```claude
/statfish:simular "Who fails to get in touch, at which step and why?"
```

A good question names what the person is trying to achieve. Others that work:

- “Who does not finish signing up, and at which field do they leave?”
- “Who abandons the payment on a phone?”
- “Who looks for the yearly plan and ends up on the monthly one?”

You can also ask in your own words. Claude Code uses the skill when you ask it to simulate users or to look for the frictions of a flow.

The report comes out in the language of your question: Spanish, English, Portuguese, French, German, Chinese or Japanese. With any other language, it comes out in English.

## What it will ask you

- **The country and the audience,** if the code does not make them clear. They decide which public figures are used, such as the split between phone and desktop.
- **Permission to write** in the `statfish/` folder of your repository. It is the only place it writes to, and without that permission the run cannot move forward. If you grant it with `--allowedTools`, use the absolute path, as explained in [The run cannot write its files](problemas.md#la-corrida-no-puede-escribir-sus-archivos).
- **If you want the rendering,** the address where your product runs and your consent to install Playwright if it is missing. You can say no: the run goes on, with assumptions instead of measurements.

## How long it takes and what it costs

The cost lies in reading the code, not in the number of people. The engine computes the population on your machine without spending tokens: by default there are 250,000 people, and the sample run takes less than half a minute.

That number can be changed. Ask for another amount when you simulate, or edit `poblacion` in the `[corrida]` section of the run’s model and run `statfish correr` again. More people give steadier figures and take longer. The details are in [Model format](formato-modelo.md).

The project’s feasibility analysis estimates about US$2.8 with Claude Sonnet 5.5 for a medium repository, and about US$5.6 with Claude Opus 5.5. These are estimates, not measurements, and a larger repository costs more.

## What you get

When it finishes, Claude Code sums up the answer and gives you the paths of the files. Start with `informe.html`, which opens in any browser:

```text
statfish/2026-12-03-agendar/
├── informe.html          the report, to read
├── informe.md            the same, in Markdown
├── salida/perfiles.csv   one profile per row
├── salida/usuarios.csv   one person per row
└── manifiesto.json       the fingerprint of each file
```

Continue with [Read the report](leer-informe.md).
