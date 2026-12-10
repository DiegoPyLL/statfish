import { SITIO } from '../lib/meta.js'
import EnlaceExterno from './EnlaceExterno.jsx'
import MarcaGithub from './MarcaGithub.jsx'

export const COMANDOS = ['claude plugin marketplace add DiegoPyLL/statfish', 'claude plugin install statfish@statfish']
export const USO = '/statfish:simular "¿Quién no logra contactar, en qué paso y por qué?"'

/**
 * La ficha con todo lo que hace falta para empezar: los dos comandos que
 * instalan el plugin y el primero que se usa, cada uno con su botón de copiar
 * (lo activa lib/copiar.js). El de uso va con su propio prompt, porque se
 * escribe en Claude Code y no en la terminal. `id` es el de la ficha; su título
 * lleva `id-titulo` y nombra también la pantalla que la contiene.
 */
export default function Ficha({ id }) {
  return (
    <div className="ficha" id={id} role="group" aria-labelledby={`${id}-titulo`}>
      <p className="ficha-cabeza">
        <span id={`${id}-titulo`}>Instalar y usar</span>
        <span>{`Versión ${SITIO.version}`}</span>
      </p>
      <ol className="ficha-pasos">
        {[...COMANDOS, USO].map((comando, i) => (
          <li key={comando} className={comando === USO ? 'uso' : undefined}>
            <code>{comando}</code>
            <button type="button" className="copiar" data-copiar={comando}>
              <span className="copiar-texto">Copiar</span>
              <span className="oculto">{` el comando ${i + 1}`}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="ficha-pie">
        Los dos primeros van en la terminal y el tercero, en Claude Code dentro de tu repo. Requiere Python 3.11 o
        más. <a href="/documentacion">Lee la documentación</a>.{' '}
        <EnlaceExterno className="con-marca" href={SITIO.repositorio}>
          <MarcaGithub />
          Ver el código en GitHub
        </EnlaceExterno>
      </p>
      <p className="oculto" role="status" />
    </div>
  )
}
