import { describe, it, expect, vi } from 'vitest'
import { rawgFetch, getGames, getGame, RawgError, errorMessage } from './rawgClient.js'

function res(status, body) {
  return { ok: status >= 200 && status < 300, status, json: async () => body }
}

describe('rawgClient', () => {
  it('llama solo al proxy propio y nunca envía una clave', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(res(200, { results: [] }))
    await getGames({ page: 2, search: 'zelda' }, { fetchImpl })
    const url = fetchImpl.mock.calls[0][0]
    expect(url.startsWith('/api/rawg?')).toBe(true)
    expect(url).not.toMatch(/key=/i)
    expect(url).not.toContain('api.rawg.io')
    expect(url).toContain('path=games')
    expect(url).toContain('page=2')
    expect(url).toContain('search=zelda')
  })

  it('envía el filtro de plataforma como parent_platforms y el de género como genres', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(res(200, {}))
    await getGames({ genres: 'action', platforms: '1' }, { fetchImpl })
    const params = new URL(fetchImpl.mock.calls[0][0], 'http://x').searchParams
    expect(params.get('parent_platforms')).toBe('1')
    expect(params.get('genres')).toBe('action')
    expect(params.get('platforms')).toBeNull()
  })

  it('omite parámetros vacíos', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(res(200, {}))
    await getGames({ page: 1, search: '', genres: undefined }, { fetchImpl })
    const url = fetchImpl.mock.calls[0][0]
    expect(url).not.toContain('search=')
    expect(url).not.toContain('genres=')
  })

  it('codifica el texto de búsqueda malicioso', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(res(200, {}))
    await getGames({ search: '<script>alert(1)</script>' }, { fetchImpl })
    const url = fetchImpl.mock.calls[0][0]
    expect(url).not.toContain('<script>')
    expect(url).toContain('%3Cscript%3E')
  })

  it('pide el detalle con la ruta games/<id>', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(res(200, { id: 3498 }))
    await getGame(3498, { fetchImpl })
    expect(fetchImpl.mock.calls[0][0]).toContain('path=games%2F3498')
  })

  it.each([
    [401, 'config'],
    [403, 'config'],
    [429, 'rate_limit'],
    [404, 'not_found'],
    [500, 'upstream'],
    [502, 'upstream'],
  ])('traduce el HTTP %s a RawgError(%s)', async (status, kind) => {
    const fetchImpl = vi.fn().mockResolvedValue(res(status, {}))
    await expect(rawgFetch('games', {}, { fetchImpl })).rejects.toMatchObject({ name: 'RawgError', kind })
  })

  it('usa el tipo de error que manda el proxy', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(res(502, { error: 'config' }))
    await expect(rawgFetch('games', {}, { fetchImpl })).rejects.toMatchObject({ kind: 'config' })
  })

  it('un fallo de red es RawgError(network)', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    const err = await rawgFetch('games', {}, { fetchImpl }).catch((e) => e)
    expect(err).toBeInstanceOf(RawgError)
    expect(err.kind).toBe('network')
  })

  it('deja pasar el AbortError para que el hook lo ignore', async () => {
    const abort = Object.assign(new Error('aborted'), { name: 'AbortError' })
    const fetchImpl = vi.fn().mockRejectedValue(abort)
    await expect(rawgFetch('games', {}, { fetchImpl })).rejects.toMatchObject({ name: 'AbortError' })
  })

  it('da mensajes en español para cada tipo de error', () => {
    expect(errorMessage(new RawgError('config'))).toMatch(/no está configurado/i)
    expect(errorMessage(new RawgError('rate_limit'))).toMatch(/demasiadas peticiones/i)
    expect(errorMessage(new RawgError('not_found'))).toMatch(/no encontrado/i)
    expect(errorMessage(new RawgError('network'))).toMatch(/conexión/i)
  })
})
