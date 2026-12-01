import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ThemeToggle from '../components/ThemeToggle.jsx'
import { useTheme } from './useTheme.js'

function Probe() {
  const { theme, toggle } = useTheme()
  return <ThemeToggle theme={theme} onToggle={toggle} />
}

function mockSystem(light) {
  window.matchMedia = vi.fn().mockReturnValue({ matches: light })
}

beforeEach(() => {
  window.localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  mockSystem(false)
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('tema oscuro y claro', () => {
  it('por defecto sigue al sistema (oscuro)', () => {
    render(<Probe />)
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(screen.getByRole('switch', { name: /tema claro/i })).toHaveAttribute('aria-checked', 'false')
  })

  it('por defecto sigue al sistema (claro)', () => {
    mockSystem(true)
    render(<Probe />)
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true')
  })

  it('al pulsar cambia el tema y lo recuerda', async () => {
    render(<Probe />)
    await userEvent.click(screen.getByRole('switch'))
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    expect(window.localStorage.getItem('tema')).toBe('light')
  })

  it('una preferencia guardada gana al sistema', () => {
    window.localStorage.setItem('tema', 'light')
    render(<Probe />)
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
  })

  it('un valor guardado raro se ignora', () => {
    window.localStorage.setItem('tema', '<script>')
    render(<Probe />)
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
  })

  it('funciona aunque el almacenamiento falle', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    render(<Probe />)
    await userEvent.click(screen.getByRole('switch'))
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
  })
})
