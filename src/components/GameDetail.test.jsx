import { render, screen } from '@testing-library/react'
import { vi, beforeEach } from 'vitest'

vi.mock('../services/rawgClient.js', async () => {
  const actual = await vi.importActual('../services/rawgClient.js')
  return { ...actual, getGame: vi.fn() }
})

import { getGame, RawgError } from '../services/rawgClient.js'
import GameDetail from './GameDetail.jsx'

beforeEach(() => {
  getGame.mockReset()
})

describe('GameDetail', () => {
  it('muestra la ficha completa y un enlace para volver', async () => {
    getGame.mockResolvedValue({
      id: 1,
      name: 'Juego',
      released: '2020-05-01',
      metacritic: 88,
      background_image: 'https://media.rawg.io/a.jpg',
      genres: [{ name: 'Action' }],
      parent_platforms: [{ platform: { name: 'PC' } }],
      description_raw: 'Primera línea.\nSegunda línea.',
    })
    render(<GameDetail id="1" />)
    expect(await screen.findByRole('heading', { name: 'Juego', level: 2 })).toBeInTheDocument()
    expect(screen.getByText('2020-05-01')).toBeInTheDocument()
    expect(screen.getByText('Action')).toBeInTheDocument()
    expect(screen.getByText('Segunda línea.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /volver/i })).toHaveAttribute('href', '#/')
  })

  it('muestra HTML de la descripción como texto plano sin interpretarlo', async () => {
    const html = '<script>alert(1)</script><b>negrita</b>'
    getGame.mockResolvedValue({ id: 1, name: 'X', description_raw: html })
    const { container } = render(<GameDetail id="1" />)
    expect(await screen.findByText(html)).toBeInTheDocument()
    expect(container.querySelector('script')).toBeNull()
    expect(container.querySelector('b')).toBeNull()
  })

  it('quita las marcas de título (###) de la descripción de RAWG', async () => {
    getGame.mockResolvedValue({ id: 1, name: 'X', description_raw: 'Intro.\n\n###Setting\n\nTexto del mundo.' })
    render(<GameDetail id="1" />)
    expect(await screen.findByText('Setting')).toBeInTheDocument()
    expect(screen.queryByText(/###/)).toBeNull()
  })

  it('muestra "Juego no encontrado" ante un 404', async () => {
    getGame.mockImplementation(() => Promise.reject(new RawgError('not_found', 404)))
    render(<GameDetail id="999" />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Juego no encontrado.')
  })
})
