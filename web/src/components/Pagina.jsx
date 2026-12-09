import { SITIO } from '../lib/meta.js'

/**
 * El marco de todas las páginas: el salto al contenido, la cabecera con el logo
 * (la lámina de Óscar), el `main` y el pie. Las anclas apuntan a la portada para
 * que funcionen también desde la 404.
 */
export default function Pagina({ children }) {
  return (
    <>
      <a className="salto" href="#contenido">
        Saltar al contenido
      </a>
      <header className="cabecera">
        <a className="marca" href="/">
          <img src="/oscar-logo.webp" width="128" height="82" alt="" />
          {SITIO.nombre}
        </a>
        <nav className="navegacion" aria-label="Principal">
          <a className="ancla" href="/#enjambre">
            Comparación
          </a>
          <a className="ancla" href="/#metodo">
            Cómo funciona
          </a>
          <a className="ancla" href="/#preguntas">
            Preguntas
          </a>
          <a href={SITIO.repositorio}>GitHub</a>
        </nav>
      </header>
      <main id="contenido">{children}</main>
      <footer className="pie">
        <span>{`© ${new Date().getFullYear()} ${SITIO.nombre}`}</span>
        <a href={SITIO.repositorio}>Código en GitHub</a>
      </footer>
    </>
  )
}
