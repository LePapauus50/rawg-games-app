import { render, screen } from '@testing-library/react'
import GameCard from './GameCard.jsx'

const full = {
  id: 3498,
  name: 'Grand Theft Auto V',
  background_image: 'https://media.rawg.io/media/games/x.jpg',
  metacritic: 92,
  parent_platforms: [{ platform: { name: 'PC' } }, { platform: { name: 'PlayStation' } }],
}

describe('GameCard', () => {
  it('muestra portada, nombre, Metacritic y plataformas', () => {
    render(<GameCard game={full} />)
    expect(screen.getByRole('img', { name: /portada de grand theft auto v/i })).toHaveAttribute('src', full.background_image)
    expect(screen.getByRole('link', { name: 'Grand Theft Auto V' })).toHaveAttribute('href', '#/game/3498')
    expect(screen.getByText('92')).toBeInTheDocument()
    expect(screen.getByText('PC · PS')).toBeInTheDocument()
    expect(screen.getByLabelText('Plataformas: PC, PlayStation')).toBeInTheDocument()
  })

  it('muestra el rango con tres cifras', () => {
    render(<GameCard game={full} rank={7} />)
    expect(screen.getByText('#007')).toBeInTheDocument()
  })

  it('sin portada compone la celda con las iniciales en puntos, no con un hueco vacío', () => {
    const { container } = render(<GameCard game={{ id: 5, name: 'Half-Life 2', background_image: null }} />)
    expect(screen.getByRole('img', { name: /sin portada/i })).toBeInTheDocument()
    expect(container.querySelectorAll('.card-empty .dm-on').length).toBeGreaterThan(10)
  })

  it('el medidor de puntuación es decorativo y el número se lee como texto', () => {
    const { container } = render(<GameCard game={full} />)
    expect(container.querySelector('.meter')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelectorAll('.meter-on--top')).toHaveLength(9)
  })

  it('usa valores alternativos cuando faltan datos', () => {
    render(<GameCard game={{ id: 1, name: 'Sin datos', background_image: null, metacritic: null, parent_platforms: [] }} />)
    expect(screen.getByRole('img', { name: /sin portada/i })).toBeInTheDocument()
    expect(screen.getByText('N/D')).toBeInTheDocument()
    expect(screen.getByText(/plataformas: n\/d/i)).toBeInTheDocument()
  })

  it('pinta como texto un nombre con HTML y no crea elementos', () => {
    const evil = '<img src=x onerror=alert(1)>'
    const { container } = render(<GameCard game={{ ...full, name: evil, background_image: null }} />)
    expect(screen.getByText(evil)).toBeInTheDocument()
    expect(container.querySelectorAll('img')).toHaveLength(0)
    expect(container.querySelector('[onerror]')).toBeNull()
  })

  it('descarta imágenes que no son https', () => {
    const { container } = render(<GameCard game={{ ...full, background_image: 'javascript:alert(1)' }} />)
    expect(container.querySelectorAll('img')).toHaveLength(0)
    expect(screen.getByRole('img', { name: /sin portada/i })).toBeInTheDocument()
  })

  it('no crea un enlace si el id no es seguro', () => {
    render(<GameCard game={{ ...full, id: '../../evil' }} />)
    expect(screen.queryByRole('link')).toBeNull()
  })
})
