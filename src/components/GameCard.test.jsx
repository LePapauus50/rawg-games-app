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
    expect(screen.getByText('PC · PlayStation')).toBeInTheDocument()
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
