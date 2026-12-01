import { describe, it, expect } from 'vitest'
import { initials, normalize, textToDots } from './dotfont.js'

describe('fuente de puntos', () => {
  it('cada carácter ocupa 5 columnas más 1 de hueco', () => {
    expect(textToDots('A').cols).toBe(5)
    expect(textToDots('AB').cols).toBe(11)
    expect(textToDots('JUEGOS').cols).toBe(35)
  })

  it('todos los puntos caen dentro de la rejilla de 7 filas', () => {
    const { cols, rows, dots } = textToDots('JUEGOS 0123456789')
    expect(rows).toBe(7)
    expect(dots.length).toBeGreaterThan(50)
    for (const d of dots) {
      expect(d.x).toBeGreaterThanOrEqual(0)
      expect(d.x).toBeLessThan(cols)
      expect(d.y).toBeGreaterThanOrEqual(0)
      expect(d.y).toBeLessThan(7)
    }
  })

  it('la I y la L tienen formas distintas y el espacio no enciende nada', () => {
    expect(textToDots('I').dots).not.toEqual(textToDots('L').dots)
    expect(textToDots(' ').dots).toHaveLength(0)
  })

  it('quita tildes, pasa a mayúsculas y deja huecos para lo que no existe', () => {
    expect(normalize('Árbol ñandú')).toBe('ARBOL NANDU')
    expect(textToDots('<>').dots).toHaveLength(0)
    expect(textToDots('é').dots).toEqual(textToDots('E').dots)
  })

  it('un nombre con HTML solo produce puntos, nunca elementos', () => {
    const { dots } = textToDots('<img src=x onerror=alert(1)>')
    expect(dots.every((d) => Number.isInteger(d.x) && Number.isInteger(d.y))).toBe(true)
  })

  it('saca las iniciales con un máximo de dos y un valor por defecto', () => {
    expect(initials('Half-Life 2')).toBe('HL')
    expect(initials('The Witcher 3: Wild Hunt')).toBe('TW')
    expect(initials('???')).toBe('?')
    expect(initials('')).toBe('?')
  })
})
