import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi, beforeEach } from 'vitest'

vi.mock('./services/rawgClient.js', async () => {
  const actual = await vi.importActual('./services/rawgClient.js')
  return { ...actual, getGames: vi.fn(), getGame: vi.fn(), getGenres: vi.fn(), getPlatforms: vi.fn() }
})

import { getGames, getGame, getGenres, getPlatforms } from './services/rawgClient.js'
import App from './App.jsx'

const page1 = { results: [{ id: 1, name: 'Juego Uno' }], next: true, previous: false }
const page2 = { results: [{ id: 2, name: 'Juego Dos' }], next: false, previous: true }
const empty = { results: [], next: false, previous: false }

beforeEach(() => {
  getGames.mockReset()
  getGame.mockReset()
  getGenres.mockReset()
  getPlatforms.mockReset()
  getGenres.mockResolvedValue({ results: [{ id: 4, slug: 'action', name: 'Action' }, { id: 51, slug: 'indie', name: 'Indie' }] })
  getPlatforms.mockResolvedValue({ results: [{ id: 1, name: 'PC' }, { id: 2, name: 'PlayStation' }] })
  window.location.hash = ''
})

describe('listado y paginación', () => {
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

describe('pantalla de puntos y tema', () => {
  it('muestra el total de títulos que declara RAWG en la pantalla', async () => {
    getGames.mockResolvedValue({ ...page1, count: 901661 })
    render(<App />)
    expect(await screen.findByRole('img', { name: /901\.661 juegos|901,661 juegos|901661 juegos/ })).toBeInTheDocument()
  })

  it('la cabecera sigue siendo un h1 legible para lectores de pantalla', async () => {
    getGames.mockResolvedValue(page1)
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: /explorador de videojuegos/i })).toBeInTheDocument()
    await screen.findByText('Juego Uno')
  })

  it('numera las tarjetas por rango de popularidad y sigue contando en la página 2', async () => {
    getGames.mockResolvedValueOnce({ ...page1, count: 40 }).mockResolvedValueOnce({ ...page2, count: 40 })
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Juego Uno')
    expect(screen.getByText('#001')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    expect(await screen.findByText('#021')).toBeInTheDocument()
  })

  it('el interruptor cambia el tema de toda la app', async () => {
    getGames.mockResolvedValue(page1)
    const user = userEvent.setup()
    render(<App />)
    const before = document.documentElement.getAttribute('data-theme')
    await user.click(screen.getByRole('switch'))
    expect(document.documentElement.getAttribute('data-theme')).not.toBe(before)
    await screen.findByText('Juego Uno')
  })
})

describe('búsqueda y filtros', () => {
  it('carga las opciones de género y plataforma desde el proxy', async () => {
    getGames.mockResolvedValue(page1)
    render(<App />)
    expect(await screen.findByRole('option', { name: 'Action' })).toBeInTheDocument()
    expect(await screen.findByRole('option', { name: 'PlayStation' })).toBeInTheDocument()
  })

  it('filtrar por género pide solo ese género y vuelve a la página 1', async () => {
    getGames.mockResolvedValue(page1)
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Juego Uno')
    await user.click(screen.getByRole('button', { name: 'Siguiente' }))
    await waitFor(() => expect(getGames).toHaveBeenCalledTimes(2))
    await screen.findByText('Página 2')
    await screen.findByRole('option', { name: 'Action' })
    await user.selectOptions(screen.getByLabelText('Género'), 'action')
    await waitFor(() => expect(getGames.mock.calls.at(-1)[0]).toMatchObject({ page: 1, genres: 'action' }))
  })

  it('combina género y plataforma en la misma petición', async () => {
    getGames.mockResolvedValue(page1)
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('option', { name: 'Action' })
    await user.selectOptions(screen.getByLabelText('Género'), 'indie')
    await user.selectOptions(screen.getByLabelText('Plataforma'), '2')
    await waitFor(() =>
      expect(getGames.mock.calls.at(-1)[0]).toMatchObject({ genres: 'indie', platforms: '2', page: 1 }),
    )
  })

  it('"Limpiar filtros" vuelve al listado de populares', async () => {
    getGames.mockResolvedValue(page1)
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('option', { name: 'Action' })
    const clear = screen.getByRole('button', { name: /limpiar filtros/i })
    expect(clear).toBeDisabled()
    await user.selectOptions(screen.getByLabelText('Género'), 'action')
    expect(clear).toBeEnabled()
    await user.click(clear)
    await waitFor(() => expect(getGames.mock.calls.at(-1)[0]).toMatchObject({ page: 1, genres: '', search: '', platforms: '' }))
    expect(screen.getByLabelText('Género')).toHaveValue('')
  })

  it('muestra "No se encontraron juegos" si no hay resultados', async () => {
    getGames.mockResolvedValueOnce(page1).mockResolvedValue(empty)
    const user = userEvent.setup()
    render(<App />)
    await screen.findByText('Juego Uno')
    await screen.findByRole('option', { name: 'Action' })
    await user.selectOptions(screen.getByLabelText('Género'), 'indie')
    expect(await screen.findByText('No se encontraron juegos.')).toBeInTheDocument()
  })

  it('si fallan las opciones de filtro avisa pero el listado sigue funcionando', async () => {
    getGames.mockResolvedValue(page1)
    getGenres.mockImplementation(() => Promise.reject(new Error('fallo')))
    render(<App />)
    expect(await screen.findByText('Juego Uno')).toBeInTheDocument()
    expect(await screen.findByText(/no se pudieron cargar los filtros/i)).toBeInTheDocument()
  })
})
