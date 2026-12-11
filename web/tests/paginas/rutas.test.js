import { describe, expect, it } from 'vitest'

import { BASES } from '../../src/lib/meta.js'
import Documentacion from '../../src/paginas/Documentacion.jsx'
import Inicio from '../../src/paginas/Inicio.jsx'
import NoEncontrada from '../../src/paginas/NoEncontrada.jsx'
import { COMPONENTES } from '../../src/paginas/rutas.js'

describe('COMPONENTES', () => {
  it('tiene un componente por cada página de BASES y ninguno de más', () => {
    expect(Object.keys(COMPONENTES).sort()).toEqual(Object.keys(BASES).sort())
  })

  it('asocia cada ruta con un componente', () => {
    for (const componente of Object.values(COMPONENTES)) expect(componente).toBeTypeOf('function')
  })

  it('asocia la portada, la documentación y la 404 con sus páginas', () => {
    expect(COMPONENTES['/']).toBe(Inicio)
    expect(COMPONENTES['/documentacion']).toBe(Documentacion)
    expect(COMPONENTES['/404']).toBe(NoEncontrada)
  })
})
