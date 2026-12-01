import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, beforeEach } from 'vitest'

vi.mock('./services/rawgClient.js', async () => {
  const actual = await vi.importActual('./services/rawgClient.js')
  return { ...actual, getGames: vi.fn(), getGame: vi.fn() }
})

import { getGames, getGame } from './services/rawgClient.js'
import App from './App.jsx'

const page1 = { results: [{ id: 1, name: 'Juego Uno' }], next: true, previous: false }
const page2 = { results: [{ id: 2, name: 'Juego Dos' }], next: false, previous: true }

beforeEach(() => {
  getGames.mockReset()
  getGame.mockReset()
  window.location.hash = ''
})

describe('App', () => {
  it('muestra el título y el listado inicial', async () => {
    getGames.mockResolvedValue(page1)
    render(<App />)
    expect(screen.getByRole('heading', { name: /explorador de videojuegos/i })).toBeInTheDocument()
    expect(screen.getByText(/cargando juegos/i)).toBeInTheDocument()
    expect(await screen.findByText('Juego Uno')).toBeInTheDocument()
  })

  it('pagina: Siguiente carga la página 2 y se desactiva al final', async () => {
    getGames.mockResolvedValueOnce(page1).mockResolvedValueOnce(page2)
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Juego Uno')
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    await screen.findByText('Juego Dos')
    expect(getGames.mock.calls[1][0]).toMatchObject({ page: 2 })
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeEnabled()
  })

  it('abre la ficha y al volver conserva la página', async () => {
    getGames.mockResolvedValueOnce(page1).mockResolvedValue(page2)
    getGame.mockResolvedValue({ id: 2, name: 'Juego Dos', description_raw: 'Texto' })
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Juego Uno')
    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    await user.click(await screen.findByRole('link', { name: 'Juego Dos' }))
    expect(await screen.findByRole('heading', { name: 'Juego Dos', level: 2 })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: /volver/i }))
    await waitFor(() => expect(screen.getByText('Página 2')).toBeInTheDocument())
  })
})
