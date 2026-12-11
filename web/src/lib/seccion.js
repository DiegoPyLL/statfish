/**
 * Al cambiar de idioma, la persona sigue donde estaba: el enlace lleva la sección
 * que lee en la documentación (la que marca lib/indice.js) o, si no hay, el ancla
 * de la dirección. Las anclas son las mismas en todos los idiomas.
 */
export function conservarSeccion(documento = document) {
  for (const enlace of documento.querySelectorAll('a[hreflang]')) {
    enlace.addEventListener('click', () => {
      enlace.hash = documento.querySelector('.indice [aria-current]')?.hash ?? location.hash
    })
  }
}
