// Cliente HTTP del frontend. SOLO habla con nuestro proxy (/api/rawg).
// No conoce la API Key ni la URL de RAWG: la clave vive únicamente en el servidor.

const PROXY_URL = '/api/rawg'

export class RawgError extends Error {
  // kind: 'config' | 'rate_limit' | 'not_found' | 'network' | 'upstream' | 'bad_request'
  constructor(kind, status = 0) {
    super(kind)
    this.name = 'RawgError'
    this.kind = kind
    this.status = status
  }
}

const MESSAGES = {
  config: 'El servicio no está configurado correctamente.',
  rate_limit: 'Demasiadas peticiones. Espera un momento y vuelve a intentarlo.',
  not_found: 'Juego no encontrado.',
  network: 'No se pudo conectar. Revisa tu conexión y reintenta.',
  upstream: 'El servicio de juegos no responde ahora mismo. Reintenta en unos segundos.',
  bad_request: 'La petición no es válida.',
}

export function errorMessage(error) {
  return MESSAGES[error?.kind] ?? MESSAGES.upstream
}

function kindFromStatus(status, bodyError) {
  if (bodyError && bodyError in MESSAGES) return bodyError
  if (status === 401 || status === 403) return 'config'
  if (status === 429) return 'rate_limit'
  if (status === 404) return 'not_found'
  if (status === 400) return 'bad_request'
  return 'upstream'
}

export async function rawgFetch(path, params = {}, { signal, fetchImpl = fetch } = {}) {
  const query = new URLSearchParams({ path })
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(name, String(value))
  }

  let res
  try {
    res = await fetchImpl(`${PROXY_URL}?${query.toString()}`, { signal })
  } catch (err) {
    if (err?.name === 'AbortError') throw err
    throw new RawgError('network')
  }

  if (!res.ok) {
    let bodyError
    try {
      bodyError = (await res.json())?.error
    } catch {
      // cuerpo no JSON: nos quedamos con el código HTTP
    }
    throw new RawgError(kindFromStatus(res.status, bodyError), res.status)
  }

  try {
    return await res.json()
  } catch {
    throw new RawgError('upstream', res.status)
  }
}

export const PAGE_SIZE = 20

export function getGames({ page = 1, search, genres, platforms } = {}, options) {
  return rawgFetch(
    'games',
    // "platforms" del usuario son ids de plataformas padre de RAWG (PC, PlayStation...): parent_platforms.
    { page, page_size: PAGE_SIZE, ordering: '-added', search, genres, parent_platforms: platforms },
    options,
  )
}

export function getGame(id, options) {
  return rawgFetch(`games/${encodeURIComponent(id)}`, {}, options)
}

export function getGenres(options) {
  return rawgFetch('genres', {}, options)
}

export function getPlatforms(options) {
  return rawgFetch('platforms/lists/parents', {}, options)
}
