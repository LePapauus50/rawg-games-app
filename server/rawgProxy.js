// Lógica del proxy a RAWG. Función pura: no depende de Vercel ni de Vite,
// así se puede probar con un fetch simulado y reutilizar en producción y desarrollo.
// La API Key SOLO se recibe aquí (desde el entorno del servidor) y nunca se devuelve.

const RAWG_BASE = 'https://api.rawg.io/api/'
const UPSTREAM_TIMEOUT_MS = 8000

// Lista blanca de rutas de RAWG que el cliente puede pedir.
const ALLOWED_PATHS = [
  /^games$/,
  /^games\/[a-z0-9][a-z0-9-]{0,99}$/, // id numérico o slug
  /^genres$/,
  /^platforms\/lists\/parents$/,
]

// Lista blanca de parámetros y su formato. Cualquier otro parámetro se descarta.
const ALLOWED_PARAMS = {
  page: /^[1-9][0-9]{0,3}$/,
  page_size: /^[1-9][0-9]?$/,
  search: /^[^\u0000-\u001f\u007f]{1,100}$/,
  genres: /^[a-z0-9,_-]{1,60}$/,
  parent_platforms: /^[0-9,]{1,30}$/,
  ordering: /^-?[a-z_]{1,30}$/,
}

function json(status, body, headers = {}) {
  return { status, body, headers }
}

function errorResponse(status, error, message) {
  return json(status, { error, message })
}

function firstString(value) {
  if (Array.isArray(value)) return value.length === 1 && typeof value[0] === 'string' ? value[0] : null
  return typeof value === 'string' ? value : null
}

// RAWG devuelve en "next" y "previous" URLs completas que INCLUYEN la API Key (?key=...).
// Si las reenviáramos, la clave llegaría al navegador. Se convierten en booleanos
// y, como defensa extra, se elimina cualquier aparición de la clave en el cuerpo.
export function sanitizeUpstreamBody(data, apiKey) {
  const clean = { ...data }
  if ('next' in clean) clean.next = Boolean(clean.next)
  if ('previous' in clean) clean.previous = Boolean(clean.previous)
  const text = JSON.stringify(clean)
  if (apiKey && text.includes(apiKey)) {
    return JSON.parse(text.split(apiKey).join(''))
  }
  return clean
}

export async function handleRawgRequest({ method, query = {}, apiKey, fetchImpl = fetch }) {
  if (method !== 'GET') {
    return errorResponse(405, 'method_not_allowed', 'Método no permitido')
  }

  const path = firstString(query.path)
  if (!path || !ALLOWED_PATHS.some((re) => re.test(path))) {
    return errorResponse(400, 'bad_request', 'Ruta no permitida')
  }

  // Parámetros: solo los de la lista blanca y con formato válido. "key" del cliente se ignora.
  const params = new URLSearchParams()
  for (const [name, re] of Object.entries(ALLOWED_PARAMS)) {
    if (!(name in query)) continue
    const value = firstString(query[name])
    if (value === null || !re.test(value)) {
      return errorResponse(400, 'bad_request', `Parámetro no válido: ${name}`)
    }
    params.set(name, value)
  }

  if (!apiKey) {
    return errorResponse(500, 'config', 'El servicio no está configurado')
  }
  params.set('key', apiKey)

  const url = new URL(path, RAWG_BASE)
  url.search = params.toString()

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS)
  let res
  try {
    res = await fetchImpl(url.toString(), {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
  } catch {
    return errorResponse(502, 'upstream', 'No se pudo contactar con el servicio de juegos')
  } finally {
    clearTimeout(timer)
  }

  // Los errores de RAWG nunca se reenvían tal cual: pueden contener datos internos.
  if (res.status === 401 || res.status === 403) {
    return errorResponse(502, 'config', 'El servicio no está configurado correctamente')
  }
  if (res.status === 429) {
    const retryAfter = res.headers?.get?.('retry-after')
    return json(429, { error: 'rate_limit', message: 'Demasiadas peticiones' }, retryAfter ? { 'Retry-After': retryAfter } : {})
  }
  if (res.status === 404) {
    return errorResponse(404, 'not_found', 'No encontrado')
  }
  if (!res.ok) {
    return errorResponse(502, 'upstream', 'Error del servicio de juegos')
  }

  let data
  try {
    data = await res.json()
  } catch {
    return errorResponse(502, 'upstream', 'Respuesta no válida del servicio de juegos')
  }

  return json(200, sanitizeUpstreamBody(data, apiKey), {
    'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
  })
}
