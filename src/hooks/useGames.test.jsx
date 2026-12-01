import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'

vi.mock('../services/rawgClient.js', async () => {
  const actual = await vi.importActual('../services/rawgClient.js')
  return { ...actual, getGames: vi.fn() }
})

import { getGames, RawgError } from '../services/rawgClient.js'
import { useGames } from './useGames.js'

beforeEach(() => {
  getGames.mockReset()
})

describe('useGames', () => {
  it('carga la primera página y marca que hay siguiente pero no anterior', async () => {
    getGames.mockResolvedValue({ results: [{ id: 1, name: 'A' }], next: true, previous: false })
    const { result } = renderHook(() => useGames({ page: 1 }))
    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.games).toHaveLength(1)
    expect(result.current.hasNext).toBe(true)
    expect(result.current.hasPrev).toBe(false)
  })

  it('expone el total de resultados y lo conserva mientras carga la siguiente página', async () => {
    getGames.mockResolvedValueOnce({ results: [], next: true, previous: false, count: 901661 })
    getGames.mockImplementationOnce(() => new Promise(() => {}))
    const { result, rerender } = renderHook(({ page }) => useGames({ page }), { initialProps: { page: 1 } })
    expect(result.current.count).toBeNull()
    await waitFor(() => expect(result.current.count).toBe(901661))
    rerender({ page: 2 })
    await waitFor(() => expect(result.current.loading).toBe(true))
    expect(result.current.count).toBe(901661)
  })

  it('pide otra página cuando cambia el número de página', async () => {
    getGames.mockResolvedValue({ results: [], next: false, previous: true })
    const { rerender, result } = renderHook(({ page }) => useGames({ page }), { initialProps: { page: 1 } })
    await waitFor(() => expect(result.current.loading).toBe(false))
    rerender({ page: 2 })
    await waitFor(() => expect(getGames).toHaveBeenCalledTimes(2))
    expect(getGames.mock.calls[1][0]).toMatchObject({ page: 2 })
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.hasNext).toBe(false)
    expect(result.current.hasPrev).toBe(true)
  })

  it('guarda el error y permite reintentar', async () => {
    getGames.mockRejectedValueOnce(new RawgError('rate_limit', 429))
    getGames.mockResolvedValueOnce({ results: [{ id: 2, name: 'B' }], next: false, previous: false })
    const { result } = renderHook(() => useGames({ page: 1 }))
    await waitFor(() => expect(result.current.error?.kind).toBe('rate_limit'))
    act(() => result.current.reload())
    await waitFor(() => expect(result.current.games).toHaveLength(1))
    expect(result.current.error).toBeNull()
  })

  it('cancela la petición anterior al cambiar de parámetros', async () => {
    const signals = []
    getGames.mockImplementation((_params, { signal }) => {
      signals.push(signal)
      return new Promise(() => {})
    })
    const { rerender } = renderHook(({ page }) => useGames({ page }), { initialProps: { page: 1 } })
    rerender({ page: 2 })
    expect(signals[0].aborted).toBe(true)
  })
})
