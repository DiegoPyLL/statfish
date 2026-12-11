import { useIdioma } from '../components/Idioma.jsx'
import Pagina from '../components/Pagina.jsx'
import { componer } from '../lib/frase.js'

export default function NoEncontrada() {
  const { t, ruta } = useIdioma()
  const { titulo, texto, volver } = t.noEncontrada
  return (
    <Pagina>
      <section className="portada">
        <h1>{titulo}</h1>
        <p className="bajada">
          {componer(texto, {
            volver: (
              <a key="volver" href={ruta('/')}>
                {volver}
              </a>
            ),
          })}
        </p>
      </section>
    </Pagina>
  )
}
