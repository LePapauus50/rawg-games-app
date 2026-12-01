const DOTS = 10

// Medidor de 10 puntos para la puntuación Metacritic. De 90 para arriba se enciende en rojo.
export default function ScoreMeter({ score }) {
  const has = Number.isFinite(score)
  const lit = has ? Math.max(0, Math.min(DOTS, Math.round(score / 10))) : 0
  const top = has && score >= 90

  return (
    <svg className="meter" viewBox="0 0 16 1" width="80" height="5" aria-hidden="true" focusable="false">
      {Array.from({ length: DOTS }, (_, i) => (
        <circle
          key={i}
          cx={i * 1.6 + 0.5}
          cy="0.5"
          r="0.42"
          className={i < lit ? (top ? 'meter-on meter-on--top' : 'meter-on') : 'meter-off'}
        />
      ))}
    </svg>
  )
}
