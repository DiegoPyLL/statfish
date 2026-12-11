import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { GRUPOS } from '../../src/documentacion/secciones.js'
import es from '../../src/idiomas/es.js'
import Documentacion, { APARTADOS_CON_INDICE, SECCIONES } from '../../src/paginas/Documentacion.jsx'

describe('Documentacion', () => {
  const html = renderToStaticMarkup(<Documentacion />)
  const secciones = GRUPOS.flatMap(({ secciones }) => secciones)
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id)
  const trozo = (id) => html.slice(html.indexOf(`<section class="doc-seccion" id="${id}">`)).split('</section>')[0]

  it('no repite ids', () => {
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
  })

  it('cada enlace interno lleva a un id que existe', () => {
    const anclas = [...html.matchAll(/ href="#([^"]+)"/g)].map(([, id]) => id)
    expect(anclas.length).toBeGreaterThan(100)
    expect(anclas.filter((id) => !ids.includes(id))).toEqual([])
  })

  it('lista en el índice cada sección, por grupo y en el orden en que aparecen', () => {
    const indice = html.match(/<nav class="indice"[^>]*>(.*?)<\/nav>/)[1]
    expect([...indice.matchAll(/<a href="#([^"]+)">([^<]+)<\/a>/g)].map(([, id, nombre]) => [id, nombre])).toEqual(
      secciones.map(({ id }) => [id, es.documentacion.secciones[id]]),
    )
    expect([...indice.matchAll(/<p id="grupo-[a-z]+">([^<]+)<\/p>/g)].map(([, nombre]) => nombre)).toEqual(
      GRUPOS.map(({ id }) => es.documentacion.grupos[id]),
    )
    expect([...html.matchAll(/<section class="doc-seccion" id="([^"]+)"/g)].map(([, id]) => id)).toEqual(
      secciones.map(({ id }) => id),
    )
  })

  it('nombra cada lista del índice con su grupo', () => {
    for (const [, id] of html.matchAll(/<ul aria-labelledby="([^"]+)"/g)) expect(ids).toContain(id)
  })

  it('no salta niveles de título: h1, h2 por sección y h3 y h4 adentro', () => {
    const niveles = [...html.split('<footer')[0].matchAll(/<h([1-6])[ >]/g)].map(([, nivel]) => Number(nivel))
    expect(niveles[0]).toBe(1)
    niveles.slice(1).forEach((nivel, i) => expect(nivel - niveles[i], `título ${i + 1}`).toBeLessThanOrEqual(1))
    expect(Math.max(...niveles)).toBe(4)
  })

  it('una sección con muchos apartados abre con su índice, y una con pocos no', () => {
    expect(trozo('modelo')).toMatch(/<\/h2><ul class="apartados"><li><a href="#modelo-un-archivo-o-varias-partes">/)
    for (const { id } of secciones) {
      const apartados = trozo(id).match(/<h3 /g)?.length ?? 0
      expect(trozo(id).includes('<ul class="apartados">'), id).toBe(apartados >= APARTADOS_CON_INDICE)
    }
  })

  it('asocia cada archivo con su sección, para los enlaces entre documentos', () => {
    expect(SECCIONES['formato-modelo.md']).toBe('modelo')
    expect(Object.keys(SECCIONES)).toHaveLength(secciones.length)
  })

  it('no publica lo que es interno del proyecto, ni cita la carpeta de ejemplos que ya no existe', () => {
    expect(html).not.toContain('Criterios del PoC')
    expect(html).not.toContain('flowchart')
    expect(html.replace(/<wbr\/>/g, '')).not.toContain('ejemplos/')
  })

  it('cierra el texto con el botón que vuelve al índice', () => {
    expect(html).toContain('</section><a class="al-indice" href="#indice">Índice</a></div>')
    expect(html).toContain('<nav class="indice" id="indice" aria-label="Índice de la documentación">')
  })
})
