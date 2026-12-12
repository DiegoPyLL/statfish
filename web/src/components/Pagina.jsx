import { componer } from '../lib/frase.js'
import { SITIO } from '../lib/meta.js'
import EnlaceExterno from './EnlaceExterno.jsx'
import Icono, { GLOBO, LUNA, SOL } from './Icono.jsx'
import { useIdioma } from './Idioma.jsx'
import Idiomas from './Idiomas.jsx'
import LogoVolutus from './LogoVolutus.jsx'
import MarcaGithub from './MarcaGithub.jsx'

/** Las secciones de la portada, en el orden en que aparecen. Sus nombres están en `t.navegacion`. */
export const ANCLAS = ['metodo', 'informe', 'enjambre', 'preguntas']

/** El logo: Óscar entero, recortado del fondo y girado para que nade horizontal, a 2x y 3x de los 44 px que ocupa. */
export const LOGO = { src: '/oscar-logo-88.webp', srcSet: '/oscar-logo-88.webp 2x, /oscar-logo-132.webp 3x', ancho: 88, alto: 49 }

/**
 * La foto del pie: otro óscar, de color natural, de Wikimedia Commons, con la
 * sombra rescatada de la versión de 2006 del mismo archivo (la de 2020 la aplastó
 * a negro), reescalado con el detalle realzado y recortado del fondo con todo su
 * cuerpo, para que el título del pie pase por detrás. Sale del encuadre por la
 * derecha y por abajo: por eso va pegado al borde de la página y a la línea del
 * crédito, tras la que se hunde. Cada ancho va en AVIF y en WebP, con alfa. Su
 * licencia, CC BY-SA 3.0, pide nombrar al autor, enlazar la licencia y decir qué
 * se cambió; el crédito lo hace (`t.pie.credito`). La procedencia de cada
 * archivo está en su `.json`.
 */
export const FOTO_PIE = {
  anchos: [800, 1200, 1600],
  ancho: 1600,
  alto: 1228,
  autor: 'Jón Helgi Jónsson',
  fuente: 'https://commons.wikimedia.org/wiki/File:Astronotus_ocellatus.jpg',
  licencia: ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'],
}

export const VOLUTUS = 'https://volutus.cl'

/** Lo que ocupa la foto del pie: hasta 64rem desde 64rem de ancho, y todo el ancho debajo. */
export const TAMANOS_PIE = '(min-width: 64rem) 64rem, 100vw'

const variantesPie = (formato) =>
  FOTO_PIE.anchos.map((ancho) => `/astronotus-pie-${ancho}.${formato} ${ancho}w`).join(', ')

/**
 * El marco de todas las páginas: el salto al contenido, la cabecera fija con el
 * logo, la navegación, la documentación, la acción de instalar, el tema claro
 * (lib/tema.js) y el idioma, el `main` y el pie: el llamado a instalar, con el
 * óscar recortado por delante del título, y su crédito, con el logotipo de
 * Volutus en la esquina derecha. Las anclas apuntan a la portada para que
 * funcionen también desde la 404; «Instalar» lleva a la pantalla de instalar.
 * Cada enlace al repositorio lleva la marca de GitHub, y todo enlace que sale del
 * sitio se abre en otra pestaña (EnlaceExterno).
 *
 * La lista de idiomas de la cabecera es un `popover`: lo abre y lo cierra el
 * navegador, sin JavaScript. La del pie está siempre a la vista, también donde no
 * hay `popover`. El `main` lleva lo que dicen los botones de copiar.
 */
export default function Pagina({ children }) {
  const { codigo, t, ruta } = useIdioma()
  const portada = ruta('/')
  return (
    <>
      <a className="salto" href="#contenido">
        {t.saltar}
      </a>
      <header className="cabecera">
        <a className="marca" href={portada}>
          <img src={LOGO.src} srcSet={LOGO.srcSet} width={LOGO.ancho} height={LOGO.alto} alt="" />
          {SITIO.nombre}
        </a>
        <nav className="navegacion" aria-label={t.navegacion.nombre}>
          {ANCLAS.map((id) => (
            <a key={id} className="ancla" href={`${portada}#${id}`}>
              {t.navegacion[id]}
            </a>
          ))}
          <a className="ancla documentos" href={ruta('/documentacion')}>
            {t.navegacion.documentacion}
          </a>
          <EnlaceExterno className="externo" href={SITIO.repositorio}>
            <MarcaGithub />
            GitHub
          </EnlaceExterno>
          <a className="instalar" href={`${portada}#instalar`}>
            {t.navegacion.instalar}
          </a>
          <button type="button" className="tema" aria-pressed="false">
            <Icono trazo={SOL} className="sol" />
            <Icono trazo={LUNA} className="luna" />
            <span className="oculto">{t.navegacion.tema}</span>
          </button>
          <button type="button" className="idioma" popoverTarget="idiomas">
            <Icono trazo={GLOBO} />
            {codigo.toUpperCase()}
            <span className="oculto">{` · ${t.navegacion.idioma}`}</span>
          </button>
        </nav>
        <Idiomas atributos={{ id: 'idiomas', className: 'idiomas', popover: 'auto' }} />
      </header>
      <main
        id="contenido"
        data-hecho={t.copiar.hecho}
        data-hecho-aviso={t.copiar.avisoHecho}
        data-fallo={t.copiar.fallo}
        data-fallo-aviso={t.copiar.avisoFallo}
      >
        {children}
      </main>
      <footer className="pie">
        <h2>{t.pie.titulo}</h2>
        <picture className="pie-foto">
          <source type="image/avif" srcSet={variantesPie('avif')} sizes={TAMANOS_PIE} />
          <img
            src={`/astronotus-pie-${FOTO_PIE.anchos[0]}.webp`}
            srcSet={variantesPie('webp')}
            sizes={TAMANOS_PIE}
            width={FOTO_PIE.ancho}
            height={FOTO_PIE.alto}
            alt={t.pie.alt}
            loading="lazy"
            decoding="async"
          />
        </picture>
        <div className="pie-texto">
          <p className="pie-credito">
            {componer(t.pie.credito, {
              autor: (
                <EnlaceExterno key="autor" href={FOTO_PIE.fuente}>
                  {FOTO_PIE.autor}
                </EnlaceExterno>
              ),
              licencia: (
                <EnlaceExterno key="licencia" href={FOTO_PIE.licencia[1]}>
                  {FOTO_PIE.licencia[0]}
                </EnlaceExterno>
              ),
            })}
          </p>
          <div className="pie-fila">
            <span>{`© ${new Date().getFullYear()} ${SITIO.nombre}`}</span>
            <a href={ruta('/documentacion')}>{t.navegacion.documentacion}</a>
            <EnlaceExterno className="con-marca" href={SITIO.repositorio}>
              <MarcaGithub />
              {t.pie.codigo}
            </EnlaceExterno>
            <EnlaceExterno className="pie-volutus" href={VOLUTUS}>
              <LogoVolutus />
            </EnlaceExterno>
          </div>
        </div>
        <nav className="pie-idiomas" aria-label={t.navegacion.idioma}>
          <Idiomas />
        </nav>
      </footer>
    </>
  )
}
