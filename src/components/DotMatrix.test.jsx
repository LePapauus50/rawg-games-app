import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import DotMatrix from './DotMatrix.jsx'
import ScoreMeter from './ScoreMeter.jsx'
import { textToDots } from '../lib/dotfont.js'

describe('DotMatrix', () => {
  it('dibuja tantos puntos encendidos como tiene el texto', () => {
    const { container } = render(<DotMatrix text="JUEGOS" pitch={10} />)
    expect(container.querySelectorAll('.dm-on')).toHaveLength(textToDots('JUEGOS').dots.length)
    expect(container.querySelector('svg')).toHaveAttribute('width', String(35 * 10))
  })

  it('es decorativo si no se le da etiqueta y accesible si se le da', () => {
    const { container, rerender } = render(<DotMatrix text="92" />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    rerender(<DotMatrix text="92" label="Metacritic 92" />)
    expect(screen.getByRole('img', { name: 'Metacritic 92' })).toBeInTheDocument()
  })

  it('con boot cada punto lleva su columna para encenderse en orden', () => {
    const { container } = render(<DotMatrix text="AB" boot />)
    expect(container.querySelector('svg')).toHaveClass('dm--boot')
    const cols = [...container.querySelectorAll('.dm-on')].map((c) => Number(c.style.getPropertyValue('--c')))
    expect(Math.max(...cols)).toBeGreaterThan(5)
    expect(Math.min(...cols)).toBe(0)
  })

  it('un texto con HTML no crea ningún elemento fuera del SVG', () => {
    const { container } = render(<DotMatrix text={'<img src=x onerror=alert(1)>'} />)
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('[onerror]')).toBeNull()
  })
})

describe('ScoreMeter', () => {
  it('enciende un punto por cada 10 puntos', () => {
    const { container } = render(<ScoreMeter score={73} />)
    expect(container.querySelectorAll('.meter-on')).toHaveLength(7)
    expect(container.querySelectorAll('.meter-off')).toHaveLength(3)
    expect(container.querySelectorAll('.meter-on--top')).toHaveLength(0)
  })

  it('de 90 para arriba los puntos van en rojo', () => {
    const { container } = render(<ScoreMeter score={96} />)
    expect(container.querySelectorAll('.meter-on--top')).toHaveLength(10)
  })

  it('sin puntuación todos los puntos quedan apagados', () => {
    const { container } = render(<ScoreMeter score={null} />)
    expect(container.querySelectorAll('.meter-on')).toHaveLength(0)
    expect(container.querySelectorAll('.meter-off')).toHaveLength(10)
  })

  it('no se sale de la escala con valores raros', () => {
    expect(render(<ScoreMeter score={250} />).container.querySelectorAll('.meter-on')).toHaveLength(10)
    expect(render(<ScoreMeter score={-5} />).container.querySelectorAll('.meter-on')).toHaveLength(0)
  })
})
