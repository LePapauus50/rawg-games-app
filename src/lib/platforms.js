// Códigos cortos de plataforma para mostrarlos como dato (PC · PS · XBOX).
const CODES = {
  pc: 'PC',
  playstation: 'PS',
  xbox: 'XBOX',
  ios: 'IOS',
  android: 'AND',
  'apple macintosh': 'MAC',
  linux: 'LNX',
  nintendo: 'NIN',
  atari: 'ATARI',
  'commodore / amiga': 'AMIGA',
  sega: 'SEGA',
  '3do': '3DO',
  'neo geo': 'NEO',
  web: 'WEB',
}

export function platformCode(name) {
  const key = String(name ?? '').trim().toLowerCase()
  if (CODES[key]) return CODES[key]
  return key.replace(/[^a-z0-9]/g, '').slice(0, 5).toUpperCase() || '?'
}

export function pad(value, width) {
  return String(value).padStart(width, '0')
}
