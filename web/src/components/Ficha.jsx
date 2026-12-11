import { componer, rellenar } from '../lib/frase.js'
import { SITIO } from '../lib/meta.js'
import EnlaceExterno from './EnlaceExterno.jsx'
import { useIdioma } from './Idioma.jsx'
import MarcaGithub from './MarcaGithub.jsx'

export const COMANDOS = ['claude plugin marketplace add DiegoPyLL/statfish', 'claude plugin install statfish@statfish']

/** La orden que simula, con una pregunta en el idioma de quien lee. */
export const simular = (pregunta) => `/statfish:simular "${pregunta}"`

/**
 * La ficha con todo lo que hace falta para empezar: los dos comandos que
 * instalan el plugin y el primero que se usa, cada uno con su botón de copiar
 * (lo activa lib/copiar.js). El de uso va con su propio prompt, porque se
 * escribe en Claude Code y no en la terminal. `id` es el de la ficha; su título
 * lleva `id-titulo` y nombra también la pantalla que la contiene.
 */
export default function Ficha({ id }) {
  const { t, ruta } = useIdioma()
  const uso = simular(t.ficha.uso)
  return (
    <div className="ficha" id={id} role="group" aria-labelledby={`${id}-titulo`}>
      <p className="ficha-cabeza">
        <span id={`${id}-titulo`}>{t.ficha.titulo}</span>
        <span>{rellenar(t.ficha.version, { version: SITIO.version })}</span>
      </p>
      <ol className="ficha-pasos">
        {[...COMANDOS, uso].map((comando, i) => (
          <li key={comando} className={comando === uso ? 'uso' : undefined}>
            <code>{comando}</code>
            <button type="button" className="copiar" data-copiar={comando}>
              <span className="copiar-texto">{t.copiar.boton}</span>
              <span className="oculto">{rellenar(t.copiar.comando, { n: i + 1 })}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="ficha-pie">
        {componer(t.ficha.pie, {
          documentacion: (
            <a key="documentacion" href={ruta('/documentacion')}>
              {t.ficha.documentacion}
            </a>
          ),
          codigo: (
            <EnlaceExterno key="codigo" className="con-marca" href={SITIO.repositorio}>
              <MarcaGithub />
              {t.ficha.codigo}
            </EnlaceExterno>
          ),
        })}
      </p>
      <p className="oculto" role="status" />
    </div>
  )
}
