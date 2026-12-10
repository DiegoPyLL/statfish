import comprobacion from '../../../plugins/statfish/referencias/comprobacion.md?raw'
import expresiones from '../../../plugins/statfish/referencias/expresiones.md?raw'
import formatoModelo from '../../../plugins/statfish/referencias/formato-modelo.md?raw'
import formulas from '../../../plugins/statfish/referencias/formulas.md?raw'
import fuentes from '../../../plugins/statfish/referencias/fuentes.md?raw'
import informe from '../../../plugins/statfish/referencias/informe.md?raw'
import metodo from '../../../plugins/statfish/referencias/metodo.md?raw'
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
 * `id` es el ancla de la sección y va delante de las de sus títulos. `nombre` es
 * su entrada en el índice. `omitir` deja fuera apartados que son internos del
 * proyecto.
 */
export const GRUPOS = [
  {
    nombre: 'Empezar',
    secciones: [
      { id: 'que-es', nombre: 'Qué es', archivo: 'que-es.md', markdown: queEs },
      { id: 'instalar', nombre: 'Instalar', archivo: 'instalar.md', markdown: instalar },
      { id: 'primera-corrida', nombre: 'Tu primera corrida', archivo: 'primera-corrida.md', markdown: primeraCorrida },
    ],
  },
  {
    nombre: 'Usar',
    secciones: [
      { id: 'skills', nombre: 'Skills y agentes', archivo: 'skills.md', markdown: skills },
      { id: 'etapas', nombre: 'Etapas y carpeta', archivo: 'etapas.md', markdown: etapas },
      { id: 'leer-informe', nombre: 'Leer el informe', archivo: 'leer-informe.md', markdown: leerInforme },
      { id: 'render', nombre: 'Render de pantallas', archivo: 'render.md', markdown: render },
      { id: 'reproducir', nombre: 'Reproducir y comparar', archivo: 'reproducir.md', markdown: reproducir },
      { id: 'calibrar', nombre: 'Calibrar', archivo: 'calibrar.md', markdown: calibrar },
      { id: 'problemas', nombre: 'Problemas frecuentes', archivo: 'problemas.md', markdown: problemas },
    ],
  },
  {
    nombre: 'Referencia',
    secciones: [
      { id: 'comandos', nombre: 'Comandos', archivo: 'comandos.md', markdown: comandos },
      { id: 'modelo', nombre: 'modelo.toml', archivo: 'formato-modelo.md', markdown: formatoModelo },
      { id: 'expresiones', nombre: 'Expresiones', archivo: 'expresiones.md', markdown: expresiones },
      { id: 'comprobacion', nombre: 'Comprobar fricciones', archivo: 'comprobacion.md', markdown: comprobacion },
      { id: 'informe', nombre: 'Informe y marcadores', archivo: 'informe.md', markdown: informe },
      { id: 'formulas', nombre: 'Fórmulas', archivo: 'formulas.md', markdown: formulas },
      { id: 'metodo', nombre: 'Método', archivo: 'metodo.md', markdown: metodo, omitir: ['Criterios del PoC'] },
      { id: 'fuentes', nombre: 'Fuentes', archivo: 'fuentes.md', markdown: fuentes },
    ],
  },
  {
    nombre: 'Proyecto',
    secciones: [
      { id: 'limites', nombre: 'Privacidad y límites', archivo: 'limites.md', markdown: limites },
      { id: 'ampliar', nombre: 'Ampliar y licencia', archivo: 'ampliar.md', markdown: ampliar },
      { id: 'glosario', nombre: 'Glosario', archivo: 'glosario.md', markdown: glosario },
    ],
  },
]
