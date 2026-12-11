import { useIdioma } from './Idioma.jsx'

/**
 * Un enlace que sale del sitio: se abre en otra pestaña, así el recorrido de la
 * portada sigue donde quedó, y lo avisa en texto para los lectores de pantalla.
 * `noopener` corta el acceso de la pestaña nueva a esta; no lleva `noreferrer`,
 * para que el repositorio vea de dónde llega la visita (la política de
 * `_headers` ya solo manda el origen).
 */
export default function EnlaceExterno({ href, className, children }) {
  const { t } = useIdioma()
  return (
    <a className={className} href={href} target="_blank" rel="noopener">
      {children}
      <span className="oculto">{t.enlaceExterno}</span>
    </a>
  )
}
