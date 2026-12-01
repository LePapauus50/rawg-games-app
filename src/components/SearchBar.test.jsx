import { render, screen, fireEvent, act } from '@testing-library/react'
import { vi, beforeEach, afterEach } from 'vitest'
import SearchBar from './SearchBar.jsx'

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

function type(text) {
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: text } })
}

function wait(ms) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe('SearchBar', () => {
  it('con escritura rápida lanza una sola búsqueda al dejar de escribir', () => {
    const onSearch = vi.fn()
    render(<SearchBar value="" onSearch={onSearch} />)
    for (const text of ['z', 'ze', 'zel', 'zeld', 'zelda']) {
      type(text)
      wait(100)
    }
    expect(onSearch).not.toHaveBeenCalled()
    wait(299)
    expect(onSearch).not.toHaveBeenCalled()
    wait(2)
    expect(onSearch).toHaveBeenCalledTimes(1)
    expect(onSearch).toHaveBeenCalledWith('zelda')
  })

  it('recorta espacios y no repite una búsqueda igual al valor actual', () => {
    const onSearch = vi.fn()
    render(<SearchBar value="mario" onSearch={onSearch} />)
    type('  mario  ')
    wait(1000)
    expect(onSearch).not.toHaveBeenCalled()
  })

  it('refleja un cambio externo del valor (limpiar filtros)', () => {
    const { rerender } = render(<SearchBar value="zelda" onSearch={() => {}} />)
    expect(screen.getByRole('searchbox')).toHaveValue('zelda')
    rerender(<SearchBar value="" onSearch={() => {}} />)
    expect(screen.getByRole('searchbox')).toHaveValue('')
  })

  it('entrega el texto malicioso tal cual, sin interpretarlo', () => {
    const onSearch = vi.fn()
    const { container } = render(<SearchBar value="" onSearch={onSearch} />)
    type('<b>x</b>')
    wait(500)
    expect(onSearch).toHaveBeenCalledWith('<b>x</b>')
    expect(container.querySelector('b')).toBeNull()
  })
})
