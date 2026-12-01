// Vigilante de seguridad: falla si el código de src/ usa HTML sin sanitizar o llama a RAWG directamente.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it, expect } from 'vitest'

function sources(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) sources(p, out)
    else if (/\.(jsx?|tsx?)$/.test(name) && !/\.test\./.test(name)) out.push(p)
  }
  return out
}

describe('seguridad del código fuente', () => {
  const files = sources('src')

  it('hay archivos que revisar', () => {
    expect(files.length).toBeGreaterThan(5)
  })

  it('no usa innerHTML, outerHTML ni dangerouslySetInnerHTML', () => {
    const bad = files.filter((f) => /innerHTML|outerHTML|insertAdjacentHTML|dangerouslySetInnerHTML/.test(readFileSync(f, 'utf8')))
    expect(bad).toEqual([])
  })

  it('no contiene la API Key ni llama a RAWG directamente', () => {
    const bad = files.filter((f) => /VITE_[A-Z_]*KEY|api\.rawg\.io|[?&]key=|import\.meta\.env/.test(readFileSync(f, 'utf8')))
    expect(bad).toEqual([])
  })
})
