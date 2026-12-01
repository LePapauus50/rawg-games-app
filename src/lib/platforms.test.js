import { describe, it, expect } from 'vitest'
import { pad, platformCode } from './platforms.js'

describe('códigos de plataforma', () => {
  it.each([
    ['PC', 'PC'],
    ['PlayStation', 'PS'],
    ['Xbox', 'XBOX'],
    ['Apple Macintosh', 'MAC'],
    ['Commodore / Amiga', 'AMIGA'],
    ['  linux ', 'LNX'],
  ])('%s -> %s', (name, code) => {
    expect(platformCode(name)).toBe(code)
  })

  it('una plataforma desconocida usa sus primeras letras en mayúsculas', () => {
    expect(platformCode('Game Boy Advance')).toBe('GAMEB')
    expect(platformCode('')).toBe('?')
    expect(platformCode(null)).toBe('?')
  })

  it('rellena con ceros', () => {
    expect(pad(7, 3)).toBe('007')
    expect(pad(1234, 3)).toBe('1234')
  })
})
