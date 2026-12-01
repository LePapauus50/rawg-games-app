import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import GameGrid from './GameGrid.jsx'
import { RawgError } from '../services/rawgClient.js'

describe('GameGrid', () => {
  it('muestra el estado de carga', () => {
    render(<GameGrid games={[]} loading error={null} />)
    expect(screen.getByText(/cargando juegos/i)).toBeInTheDocument()
  })

  it('muestra "No se encontraron juegos" cuando no hay resultados', () => {
    render(<GameGrid games={[]} loading={false} error={null} />)
    expect(screen.getByText('No se encontraron juegos.')).toBeInTheDocument()
  })

  it.each([
    ['rate_limit', /demasiadas peticiones/i],
    ['config', /no está configurado/i],
    ['network', /conexión/i],
  ])('muestra el mensaje del error %s y permite reintentar', async (kind, text) => {
    const onRetry = vi.fn()
    render(<GameGrid games={[]} loading={false} error={new RawgError(kind)} onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent(text)
    await userEvent.click(screen.getByRole('button', { name: /reintentar/i }))
    expect(onRetry).toHaveBeenCalled()
  })

  it('pinta una tarjeta por juego', () => {
    render(<GameGrid games={[{ id: 1, name: 'A' }, { id: 2, name: 'B' }]} loading={false} error={null} />)
    expect(screen.getAllByRole('article')).toHaveLength(2)
  })
})
