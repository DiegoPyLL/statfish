import { SITIO } from '../lib/meta.js'
import EnlaceExterno from './EnlaceExterno.jsx'
import Icono, { LUNA, SOL } from './Icono.jsx'
import LogoVolutus from './LogoVolutus.jsx'
import MarcaGithub from './MarcaGithub.jsx'

/** Las secciones de la portada, en el orden en que aparecen. */
export const ANCLAS = [
  ['metodo', 'Cómo funciona'],
  ['informe', 'Informe'],
  ['enjambre', 'Comparación'],
  ['preguntas', 'Preguntas'],
]

/** El logo: Óscar entero, recortado del fondo y girado para que nade horizontal, a 2x y 3x de los 44 px que ocupa. */
export const LOGO = { src: '/oscar-logo-88.webp', srcSet: '/oscar-logo-88.webp 2x, /oscar-logo-132.webp 3x', ancho: 88, alto: 49 }

/**
 * La foto del pie: otro óscar, de color natural, de Wikimedia Commons,
 * reescalado, con el detalle realzado y recortado del fondo, para que el título
 * del pie pase por detrás. Cada ancho va en AVIF y en WebP, con alfa. Su
 * licencia, CC BY-SA 3.0, pide nombrar al autor, enlazar la licencia y decir qué
 * se cambió; el crédito lo hace. La procedencia de cada archivo está en su
 * `.json`.
 */
export const FOTO_PIE = {
  anchos: [800, 1200, 1600],
  ancho: 1600,
  alto: 1228,
  alt: 'Un pez óscar de color natural, gris con jaspeado naranja, que entra por la esquina y tapa el final del título',
  autor: 'Jón Helgi Jónsson',
  fuente: 'https://commons.wikimedia.org/wiki/File:Astronotus_ocellatus.jpg',
  licencia: ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/deed.es'],
  cambios: 'Se reescaló con Real-ESRGAN, se realzó el detalle y se recortó del fondo',
}

export const VOLUTUS = 'https://volutus.cl'

/** Lo que ocupa la foto del pie: hasta 64rem desde 64rem de ancho, y todo el ancho debajo. */
export const TAMANOS_PIE = '(min-width: 64rem) 64rem, 100vw'

const variantesPie = (formato) =>
  FOTO_PIE.anchos.map((ancho) => `/astronotus-pie-${ancho}.${formato} ${ancho}w`).join(', ')

/**
 * El marco de todas las páginas: el salto al contenido, la cabecera fija con el
 * logo, la navegación, la documentación, la acción de instalar y el tema claro
 * (lib/tema.js), el `main` y el pie: el llamado a instalar, con el óscar recortado por delante del título, y
 * su crédito, con el logotipo de Volutus en la esquina derecha. Las anclas
 * apuntan a la portada para que funcionen también desde la 404; «Instalar»
 * lleva a la pantalla de instalar. Cada enlace al repositorio lleva la marca de GitHub, y
 * todo enlace que sale del sitio se abre en otra pestaña (EnlaceExterno).
 */
export default function Pagina({ children }) {
  return (
    <>
      <a className="salto" href="#contenido">
        Saltar al contenido
      </a>
      <header className="cabecera">
        <a className="marca" href="/">
          <img src={LOGO.src} srcSet={LOGO.srcSet} width={LOGO.ancho} height={LOGO.alto} alt="" />
          {SITIO.nombre}
        </a>
        <nav className="navegacion" aria-label="Principal">
          {ANCLAS.map(([id, texto]) => (
            <a key={id} className="ancla" href={`/#${id}`}>
              {texto}
            </a>
          ))}
          <a className="ancla documentos" href="/documentacion">
            Documentación
          </a>
          <EnlaceExterno className="externo" href={SITIO.repositorio}>
            <MarcaGithub />
            GitHub
          </EnlaceExterno>
          <a className="instalar" href="/#instalar">
            Instalar
          </a>
          <button type="button" className="tema" aria-pressed="false">
            <Icono trazo={SOL} className="sol" />
            <Icono trazo={LUNA} className="luna" />
            <span className="oculto">Tema claro</span>
          </button>
        </nav>
      </header>
      <main id="contenido">{children}</main>
      <footer className="pie">
        <h2>Pon a Óscar a investigar tu repo</h2>
        <picture className="pie-foto">
          <source type="image/avif" srcSet={variantesPie('avif')} sizes={TAMANOS_PIE} />
          <img
            src={`/astronotus-pie-${FOTO_PIE.anchos[0]}.webp`}
            srcSet={variantesPie('webp')}
            sizes={TAMANOS_PIE}
            width={FOTO_PIE.ancho}
            height={FOTO_PIE.alto}
            alt={FOTO_PIE.alt}
            loading="lazy"
            decoding="async"
          />
        </picture>
        <div className="pie-texto">
          <p className="pie-credito">
            {'Foto: un óscar de color natural, de '}
            <EnlaceExterno href={FOTO_PIE.fuente}>{FOTO_PIE.autor}</EnlaceExterno>
            {' en Wikimedia Commons, con licencia '}
            <EnlaceExterno href={FOTO_PIE.licencia[1]}>{FOTO_PIE.licencia[0]}</EnlaceExterno>
            {`. ${FOTO_PIE.cambios}.`}
          </p>
          <div className="pie-fila">
            <span>{`© ${new Date().getFullYear()} ${SITIO.nombre}`}</span>
            <a href="/documentacion">Documentación</a>
            <EnlaceExterno className="con-marca" href={SITIO.repositorio}>
              <MarcaGithub />
              Código en GitHub
            </EnlaceExterno>
            <EnlaceExterno className="pie-volutus" href={VOLUTUS}>
              <LogoVolutus />
            </EnlaceExterno>
          </div>
        </div>
      </footer>
    </>
  )
}
