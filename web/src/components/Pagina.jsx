import { SITIO } from '../lib/meta.js'

/** Las secciones de la portada, en el orden en que aparecen. */
export const ANCLAS = [
  ['metodo', 'Cómo funciona'],
  ['informe', 'Informe'],
  ['enjambre', 'Comparación'],
  ['preguntas', 'Preguntas'],
]

/**
 * La foto del pie: otro óscar, de color natural, de Wikimedia Commons. Su
 * licencia, CC BY-SA 3.0, pide nombrar al autor, enlazar la licencia y decir
 * qué se cambió; el epígrafe lo hace. La procedencia de cada archivo está en su
 * `.webp.json`.
 */
export const FOTO_PIE = {
  variantes: [
    ['/astronotus-pie-800.webp', 800],
    ['/astronotus-pie-1600.webp', 1600],
  ],
  ancho: 1600,
  alto: 1066,
  alt: 'Un pez óscar de color natural, gris con jaspeado naranja, de perfil sobre fondo negro',
  autor: 'Jón Helgi Jónsson',
  fuente: 'https://commons.wikimedia.org/wiki/File:Astronotus_ocellatus.jpg',
  licencia: ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/deed.es'],
  cambios: 'reducida y con el negro ajustado',
}

/**
 * El marco de todas las páginas: el salto al contenido, la cabecera fija con el
 * logo (la foto de Óscar), la navegación y la acción de instalar siempre a la
 * vista, el `main` y el pie: el llamado a instalar, la foto de un óscar y su
 * crédito. Las anclas apuntan a la portada para que funcionen también desde la
 * 404; «Instalar» y «dos comandos» llevan a la ficha de la portada.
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
          {ANCLAS.map(([id, texto]) => (
            <a key={id} className="ancla" href={`/#${id}`}>
              {texto}
            </a>
          ))}
          <a className="externo" href={SITIO.repositorio}>
            GitHub
          </a>
          <a className="instalar" href="/#instalar">
            Instalar
          </a>
        </nav>
      </header>
      <main id="contenido">{children}</main>
      <footer className="pie">
        <div className="pie-texto">
          <h2>Pon a Óscar a investigar tu repo</h2>
          <p className="pie-invitacion">
            Se instala con <a href="/#instalar">dos comandos</a>. Después le haces una pregunta y el informe queda en tu
            repositorio.
          </p>
          <p className="pie-credito">
            {'Foto: un óscar de color natural, de '}
            <a href={FOTO_PIE.fuente}>{FOTO_PIE.autor}</a>
            {' en Wikimedia Commons, con licencia '}
            <a href={FOTO_PIE.licencia[1]}>{FOTO_PIE.licencia[0]}</a>
            {`; ${FOTO_PIE.cambios}.`}
          </p>
          <div className="pie-fila">
            <span>{`© ${new Date().getFullYear()} ${SITIO.nombre}`}</span>
            <a href={SITIO.repositorio}>Código en GitHub</a>
          </div>
        </div>
        <img
          className="pie-foto"
          src={FOTO_PIE.variantes[0][0]}
          srcSet={FOTO_PIE.variantes.map(([ruta, ancho]) => `${ruta} ${ancho}w`).join(', ')}
          sizes="(min-width: 64rem) 48rem, 100vw"
          width={FOTO_PIE.ancho}
          height={FOTO_PIE.alto}
          alt={FOTO_PIE.alt}
          loading="lazy"
          decoding="async"
        />
      </footer>
    </>
  )
}
