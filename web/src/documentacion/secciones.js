import comprobacion from '../../../plugins/statfish/referencias/comprobacion.md?raw'
import expresiones from '../../../plugins/statfish/referencias/expresiones.md?raw'
import formatoModelo from '../../../plugins/statfish/referencias/formato-modelo.md?raw'
import formulas from '../../../plugins/statfish/referencias/formulas.md?raw'
import fuentes from '../../../plugins/statfish/referencias/fuentes.md?raw'
import informe from '../../../plugins/statfish/referencias/informe.md?raw'
import metodo from '../../../plugins/statfish/referencias/metodo.md?raw'
import { ORIGINAL } from '../lib/idiomas.js'
import ampliar from './ampliar.md?raw'
import calibrar from './calibrar.md?raw'
import comandos from './comandos.md?raw'
import etapas from './etapas.md?raw'
import glosario from './glosario.md?raw'
import instalar from './instalar.md?raw'
import leerInforme from './leer-informe.md?raw'
import limites from './limites.md?raw'
import primeraCorrida from './primera-corrida.md?raw'
import problemas from './problemas.md?raw'
import queEs from './que-es.md?raw'
import render from './render.md?raw'
import reproducir from './reproducir.md?raw'
import skills from './skills.md?raw'

/**
 * Las secciones de la documentación, por grupo y en el orden en que se leen. Las
 * guías se escriben en esta carpeta. La referencia es la del plugin, la misma
 * que lee el agente: se importa y no se copia, así no se desactualiza (ADR 0002).
 *
 * `id` es el ancla de la sección y va delante de las de sus títulos. Su entrada
 * en el índice y el nombre de cada grupo están en `t.documentacion`. `omitir`
 * deja fuera apartados, por su ancla, que son internos del proyecto.
 */
export const GRUPOS = [
  {
    id: 'empezar',
    secciones: [
      { id: 'que-es', archivo: 'que-es.md', markdown: queEs },
      { id: 'instalar', archivo: 'instalar.md', markdown: instalar },
      { id: 'primera-corrida', archivo: 'primera-corrida.md', markdown: primeraCorrida },
    ],
  },
  {
    id: 'usar',
    secciones: [
      { id: 'skills', archivo: 'skills.md', markdown: skills },
      { id: 'etapas', archivo: 'etapas.md', markdown: etapas },
      { id: 'leer-informe', archivo: 'leer-informe.md', markdown: leerInforme },
      { id: 'render', archivo: 'render.md', markdown: render },
      { id: 'reproducir', archivo: 'reproducir.md', markdown: reproducir },
      { id: 'calibrar', archivo: 'calibrar.md', markdown: calibrar },
      { id: 'problemas', archivo: 'problemas.md', markdown: problemas },
    ],
  },
  {
    id: 'referencia',
    secciones: [
      { id: 'comandos', archivo: 'comandos.md', markdown: comandos },
      { id: 'modelo', archivo: 'formato-modelo.md', markdown: formatoModelo },
      { id: 'expresiones', archivo: 'expresiones.md', markdown: expresiones },
      { id: 'comprobacion', archivo: 'comprobacion.md', markdown: comprobacion },
      { id: 'informe', archivo: 'informe.md', markdown: informe },
      { id: 'formulas', archivo: 'formulas.md', markdown: formulas },
      { id: 'metodo', archivo: 'metodo.md', markdown: metodo, omitir: ['criterios-del-poc'] },
      { id: 'fuentes', archivo: 'fuentes.md', markdown: fuentes },
    ],
  },
  {
    id: 'proyecto',
    secciones: [
      { id: 'limites', archivo: 'limites.md', markdown: limites },
      { id: 'ampliar', archivo: 'ampliar.md', markdown: ampliar },
      { id: 'glosario', archivo: 'glosario.md', markdown: glosario },
    ],
  },
]

/** Las traducciones, en una carpeta por idioma (`en/instalar.md`), también las de la referencia. */
export const TRADUCCIONES = import.meta.glob('./*/*.md', { query: '?raw', import: 'default', eager: true })

/** El Markdown de una sección en un idioma. El del español es el de GRUPOS. */
export const markdownEn = (codigo, { archivo, markdown }) => (codigo === ORIGINAL ? markdown : TRADUCCIONES[`./${codigo}/${archivo}`])
