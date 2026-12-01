// @vitest-environment node
import { describe, it, expect, vi } from 'vitest'
import { handleRawgRequest, sanitizeUpstreamBody } from './rawgProxy.js'

const FAKE_KEY = 'TEST_KEY_NOT_REAL_123'

function fakeFetch(status, body = {}, headers = {}) {
  return vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (n) => headers[n.toLowerCase()] ?? null },
    json: async () => body,
  })
}

describe('handleRawgRequest: rutas, métodos y parámetros', () => {
  it('rechaza métodos distintos de GET con 405', async () => {
    const fetchImpl = fakeFetch(200)
    const r = await handleRawgRequest({ method: 'POST', query: { path: 'games' }, apiKey: FAKE_KEY, fetchImpl })
    expect(r.status).toBe(405)
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it.each(['developers', 'developers/../creators', '../games', 'games/', 'games/a/b', 'https://evil.com', '', undefined])(
    'rechaza la ruta no permitida %s con 400 sin contactar con RAWG',
    async (path) => {
      const fetchImpl = fakeFetch(200)
      const r = await handleRawgRequest({ method: 'GET', query: { path }, apiKey: FAKE_KEY, fetchImpl })
      expect(r.status).toBe(400)
      expect(fetchImpl).not.toHaveBeenCalled()
    },
  )

  it.each(['games', 'games/3498', 'games/grand-theft-auto-v', 'genres', 'platforms/lists/parents'])(
    'acepta la ruta permitida %s',
    async (path) => {
      const fetchImpl = fakeFetch(200, { results: [] })
      const r = await handleRawgRequest({ method: 'GET', query: { path }, apiKey: FAKE_KEY, fetchImpl })
      expect(r.status).toBe(200)
    },
  )

  it('ignora el parámetro key enviado por el cliente y usa solo el del entorno', async () => {
    const fetchImpl = fakeFetch(200, { results: [] })
    await handleRawgRequest({ method: 'GET', query: { path: 'games', key: 'clave-del-atacante' }, apiKey: FAKE_KEY, fetchImpl })
    const calledUrl = new URL(fetchImpl.mock.calls[0][0])
    expect(calledUrl.searchParams.get('key')).toBe(FAKE_KEY)
    expect(calledUrl.toString()).not.toContain('atacante')
  })

  it('descarta parámetros que no están en la lista blanca', async () => {
    const fetchImpl = fakeFetch(200, { results: [] })
    await handleRawgRequest({ method: 'GET', query: { path: 'games', evil: '1', page: '2' }, apiKey: FAKE_KEY, fetchImpl })
    const calledUrl = new URL(fetchImpl.mock.calls[0][0])
    expect(calledUrl.searchParams.get('evil')).toBeNull()
    expect(calledUrl.searchParams.get('page')).toBe('2')
  })

  it('siempre llama al host de RAWG, nunca a otro', async () => {
    const fetchImpl = fakeFetch(200, { results: [] })
    await handleRawgRequest({ method: 'GET', query: { path: 'games/123' }, apiKey: FAKE_KEY, fetchImpl })
    const calledUrl = new URL(fetchImpl.mock.calls[0][0])
    expect(calledUrl.origin).toBe('https://api.rawg.io')
    expect(calledUrl.pathname).toBe('/api/games/123')
  })

  it.each([
    ['page', '0'],
    ['page', 'abc'],
    ['page_size', '999'],
    ['genres', 'action;drop'],
    ['genres', '<script>'],
    ['parent_platforms', 'pc,ps4'],
    ['ordering', '-added; rm'],
  ])('devuelve 400 con %s=%s no válido', async (name, value) => {
    const fetchImpl = fakeFetch(200)
    const r = await handleRawgRequest({ method: 'GET', query: { path: 'games', [name]: value }, apiKey: FAKE_KEY, fetchImpl })
    expect(r.status).toBe(400)
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('descarta el parámetro platforms (solo se acepta parent_platforms)', async () => {
    const fetchImpl = fakeFetch(200, { results: [] })
    await handleRawgRequest({ method: 'GET', query: { path: 'games', platforms: '1', parent_platforms: '2' }, apiKey: FAKE_KEY, fetchImpl })
    const calledUrl = new URL(fetchImpl.mock.calls[0][0])
    expect(calledUrl.searchParams.get('platforms')).toBeNull()
    expect(calledUrl.searchParams.get('parent_platforms')).toBe('2')
  })

  it('rechaza un parámetro repetido (array con más de un valor)', async () => {
    const fetchImpl = fakeFetch(200)
    const r = await handleRawgRequest({ method: 'GET', query: { path: 'games', page: ['1', '2'] }, apiKey: FAKE_KEY, fetchImpl })
    expect(r.status).toBe(400)
  })

  it('codifica el texto de búsqueda malicioso como parámetro', async () => {
    const fetchImpl = fakeFetch(200, { results: [] })
    await handleRawgRequest({ method: 'GET', query: { path: 'games', search: '<script>alert(1)</script>&key=x' }, apiKey: FAKE_KEY, fetchImpl })
    const calledUrl = new URL(fetchImpl.mock.calls[0][0])
    expect(calledUrl.searchParams.get('search')).toBe('<script>alert(1)</script>&key=x')
    expect(calledUrl.searchParams.get('key')).toBe(FAKE_KEY)
  })
})

describe('handleRawgRequest: clave y errores HTTP', () => {
  it('sin RAWG_API_KEY responde 500 genérico y no llama a RAWG', async () => {
    const fetchImpl = fakeFetch(200)
    const r = await handleRawgRequest({ method: 'GET', query: { path: 'games' }, apiKey: undefined, fetchImpl })
    expect(r.status).toBe(500)
    expect(r.body.error).toBe('config')
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('RAWG 401 se convierte en 502 de configuración sin revelar la clave', async () => {
    const fetchImpl = fakeFetch(401, { detail: `Invalid key ${FAKE_KEY}` })
    const r = await handleRawgRequest({ method: 'GET', query: { path: 'games' }, apiKey: FAKE_KEY, fetchImpl })
    expect(r.status).toBe(502)
    expect(r.body.error).toBe('config')
    expect(JSON.stringify(r.body)).not.toContain(FAKE_KEY)
  })

  it('RAWG 429 se propaga como 429 con Retry-After', async () => {
    const fetchImpl = fakeFetch(429, {}, { 'retry-after': '30' })
    const r = await handleRawgRequest({ method: 'GET', query: { path: 'games' }, apiKey: FAKE_KEY, fetchImpl })
    expect(r.status).toBe(429)
    expect(r.body.error).toBe('rate_limit')
    expect(r.headers['Retry-After']).toBe('30')
  })

  it('RAWG 404 se propaga como 404', async () => {
    const fetchImpl = fakeFetch(404)
    const r = await handleRawgRequest({ method: 'GET', query: { path: 'games/999999999' }, apiKey: FAKE_KEY, fetchImpl })
    expect(r.status).toBe(404)
    expect(r.body.error).toBe('not_found')
  })

  it('RAWG 500 se convierte en 502 upstream', async () => {
    const fetchImpl = fakeFetch(500)
    const r = await handleRawgRequest({ method: 'GET', query: { path: 'games' }, apiKey: FAKE_KEY, fetchImpl })
    expect(r.status).toBe(502)
    expect(r.body.error).toBe('upstream')
  })

  it('un fallo de red se convierte en 502 upstream', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error(`getaddrinfo failed ${FAKE_KEY}`))
    const r = await handleRawgRequest({ method: 'GET', query: { path: 'games' }, apiKey: FAKE_KEY, fetchImpl })
    expect(r.status).toBe(502)
    expect(JSON.stringify(r.body)).not.toContain(FAKE_KEY)
  })
})

describe('la API Key nunca sale en la respuesta', () => {
  it('convierte next y previous (que RAWG manda con ?key=...) en booleanos', async () => {
    const upstream = {
      count: 2,
      next: `https://api.rawg.io/api/games?key=${FAKE_KEY}&page=2`,
      previous: null,
      results: [{ id: 1, name: 'Juego' }],
    }
    const fetchImpl = fakeFetch(200, upstream)
    const r = await handleRawgRequest({ method: 'GET', query: { path: 'games' }, apiKey: FAKE_KEY, fetchImpl })
    expect(r.status).toBe(200)
    expect(r.body.next).toBe(true)
    expect(r.body.previous).toBe(false)
    expect(JSON.stringify(r.body)).not.toContain(FAKE_KEY)
  })

  it('elimina la clave si aparece en cualquier otro campo', () => {
    const body = sanitizeUpstreamBody({ results: [{ name: `x${FAKE_KEY}y` }] }, FAKE_KEY)
    expect(JSON.stringify(body)).not.toContain(FAKE_KEY)
  })
})
