import { useId } from 'react'
import { textToDots } from '../lib/dotfont.js'

// Pantalla de puntos. Dibuja el texto como puntos SVG: los apagados forman la "pantalla" (un patrón)
// y los encendidos son círculos. No pinta HTML: cada carácter se busca en una tabla propia.
// "boot" enciende los puntos por columnas, una vez al montarse (con key se puede repetir al cambiar un dato).
export default function DotMatrix({ text, pitch = 8, boot = false, label, className = '' }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { cols, rows, dots } = textToDots(text)
  const patternId = `dm${uid}`
  const decorative = !label

  return (
    <svg
      className={`dm ${boot ? 'dm--boot' : ''} ${className}`.trim()}
      viewBox={`0 0 ${cols} ${rows}`}
      width={cols * pitch}
      height={rows * pitch}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? 'true' : undefined}
      focusable="false"
    >
      <defs>
        <pattern id={patternId} width="1" height="1" patternUnits="userSpaceOnUse">
          <circle cx="0.5" cy="0.5" r="0.3" className="dm-off" />
        </pattern>
      </defs>
      <rect width={cols} height={rows} fill={`url(#${patternId})`} />
      {dots.map((d) => (
        <circle
          key={`${d.x}-${d.y}`}
          className="dm-on"
          cx={d.x + 0.5}
          cy={d.y + 0.5}
          r="0.4"
          style={{ '--c': d.x }}
        />
      ))}
    </svg>
  )
}
