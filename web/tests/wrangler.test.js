import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { PAGINAS } from '../src/lib/meta.js'

const web = join(dirname(fileURLToPath(import.meta.url)), '..')
const COMENTARIO = /^\s*\/\/.*$/gm
const leer = (carpeta) => JSON.parse(readFileSync(join(carpeta, 'wrangler.jsonc'), 'utf8').replace(COMENTARIO, ''))

// Cloudflare puede ejecutar el deploy desde la raíz del monorepo o desde web/.
const CARPETAS = [
  ['la raíz', join(web, '..')],
  ['web/', web],
]

describe.each(CARPETAS)('wrangler.jsonc de %s', (_nombre, carpeta) => {
  const { name, assets, build } = leer(carpeta)

  it('publica el Worker statfish, solo con el sitio construido', () => {
    expect(name).toBe('statfish')
    expect(resolve(carpeta, assets.directory)).toBe(join(web, 'dist'))
  })

  it('compila dentro de web/, con las dependencias del lockfile', () => {
    expect(resolve(carpeta, build.cwd ?? '.')).toBe(resolve(web))
    expect(build.command).toMatch(/^pnpm install --frozen-lockfile && /)
  })

  it('no publica si falla el linter o una prueba: van antes de compilar, y cada paso exige el anterior', () => {
    expect(build.command.split(' && ').slice(1)).toEqual(['pnpm lint', 'pnpm test', 'pnpm build'])
  })

  it('una ruta que no existe recibe la página de error, que el prerender escribe como 404.html', () => {
    expect(assets.not_found_handling).toBe('404-page')
    expect(PAGINAS['/404'].archivo).toBe('404.html')
  })
})

it('las dos configuraciones usan la misma fecha de compatibilidad', () => {
  const [raiz, propia] = CARPETAS.map(([, carpeta]) => leer(carpeta).compatibility_date)
  expect(raiz).toBe(propia)
})
