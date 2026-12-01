// Utilidades de seguridad para datos que vienen de una API externa.

// Solo se aceptan imágenes servidas por https. Cualquier otra cosa (javascript:, data:, http:) se descarta.
export function safeImageUrl(value) {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

// Convierte a texto cualquier valor que se vaya a pintar (nunca HTML).
export function asText(value, fallback = '') {
  if (typeof value === 'string') return value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return fallback
}

export function platformNames(game) {
  const list = Array.isArray(game?.parent_platforms) ? game.parent_platforms : []
  return list.map((p) => asText(p?.platform?.name)).filter(Boolean)
}

export function genreNames(game) {
  const list = Array.isArray(game?.genres) ? game.genres : []
  return list.map((g) => asText(g?.name)).filter(Boolean)
}

// Id válido para usar en rutas: entero positivo o slug en minúsculas.
export function safeGameId(value) {
  const text = String(value ?? '')
  return /^[a-z0-9][a-z0-9-]{0,99}$/.test(text) ? text : null
}
