// Auditoría de secretos (Tarea de Seguridad 3).
// Busca la API Key real (leída de .env o de RAWG_API_KEY) en:
//   1) los archivos rastreados por git,  2) todo el historial de git (git log -p),  3) la carpeta dist/.
// También avisa si hay patrones sospechosos de clave en el código. No imprime nunca la clave.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

function readKey() {
  if (process.env.RAWG_API_KEY) return process.env.RAWG_API_KEY.trim()
  if (existsSync('.env')) {
    const line = readFileSync('.env', 'utf8').split(/\r?\n/).find((l) => l.startsWith('RAWG_API_KEY='))
    if (line) return line.slice('RAWG_API_KEY='.length).trim()
  }
  return ''
}

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, out)
    else out.push(p)
  }
  return out
}

let failures = 0
const report = (ok, text) => {
  console.log(`${ok ? 'OK  ' : 'FALLO'} ${text}`)
  if (!ok) failures++
}

const key = readKey()
if (key.length < 8) {
  console.log('AVISO No hay RAWG_API_KEY real definida: solo se hacen las comprobaciones de patrones.')
}

// 1) Archivos rastreados
const tracked = git(['ls-files']).split('\n').filter(Boolean)
report(!tracked.includes('.env'), '.env no está rastreado por git')
report(tracked.includes('.env.example'), '.env.example existe en el repositorio')
const ignored = (() => {
  try { git(['check-ignore', '-q', '.env']); return true } catch { return false }
})()
report(ignored, '.env está en .gitignore')

if (key.length >= 8) {
  const hits = tracked.filter((f) => existsSync(f) && readFileSync(f, 'utf8').includes(key))
  report(hits.length === 0, `la clave no aparece en archivos rastreados${hits.length ? ': ' + hits.join(', ') : ''}`)

  // 2) Historial completo
  const history = git(['log', '--all', '-p', '--format=%H'])
  report(!history.includes(key), 'la clave no aparece en el historial de git (todas las ramas)')

  // 3) Bundle
  if (existsSync('dist')) {
    const inDist = walk('dist').filter((f) => readFileSync(f, 'utf8').includes(key))
    report(inDist.length === 0, `la clave no aparece en dist/${inDist.length ? ': ' + inDist.join(', ') : ''}`)
  } else {
    console.log('AVISO dist/ no existe: ejecuta npm run build para comprobar el bundle')
  }
}

// 4) Patrones peligrosos en el código fuente
const srcFiles = tracked.filter((f) => /^src\/.*\.(jsx?|tsx?)$/.test(f) && !/\.test\./.test(f))
const bad = []
for (const f of srcFiles) {
  const text = readFileSync(f, 'utf8')
  if (/innerHTML|dangerouslySetInnerHTML|outerHTML|insertAdjacentHTML/.test(text)) bad.push(`${f}: HTML sin sanitizar`)
  if (/VITE_[A-Z_]*KEY|api\.rawg\.io|[?&]key=/.test(text)) bad.push(`${f}: referencia a clave o a RAWG directa`)
}
report(bad.length === 0, `el código de src/ no usa innerHTML ni llama a RAWG directamente${bad.length ? ': ' + bad.join('; ') : ''}`)

console.log(failures === 0 ? '\nAuditoría superada.' : `\n${failures} comprobación(es) fallida(s).`)
process.exit(failures === 0 ? 0 : 1)
