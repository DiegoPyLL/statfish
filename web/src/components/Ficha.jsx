import { SITIO } from '../lib/meta.js'

export const COMANDOS = ['claude plugin marketplace add DiegoPyLL/statfish', 'claude plugin install statfish@statfish']
export const USO = '/statfish:simular "¿Quién no logra contactar, en qué paso y por qué?"'

/**
 * La ficha de catálogo con la instalación: los dos comandos, cada uno con su
 * botón de copiar (lo activa lib/copiar.js), y el primer uso. `id` nombra la
 * ficha y debe ser único en la página.
 */
export default function Ficha({ id }) {
  return (
    <div className="ficha" role="group" aria-labelledby={id}>
      <p className="ficha-cabeza">
        <span id={id}>Instalar en Claude Code</span>
        <span>{`Versión ${SITIO.version}`}</span>
      </p>
      <ol className="ficha-pasos">
        {COMANDOS.map((comando, i) => (
          <li key={comando}>
            <code>{comando}</code>
            <button type="button" className="copiar" data-copiar={comando}>
              <span className="copiar-texto">Copiar</span>
              <span className="oculto">{` el comando ${i + 1}`}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="ficha-uso">
        Después, en tu repo: <code>{USO}</code>
      </p>
      <p className="ficha-pie">
        Requiere Python 3.11 o más. <a href={SITIO.repositorio}>Ver el código en GitHub</a>
      </p>
      <p className="oculto" role="status" />
    </div>
  )
}
