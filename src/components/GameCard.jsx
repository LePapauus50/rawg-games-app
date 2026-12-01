import { asText, platformNames, safeGameId, safeImageUrl } from '../lib/safe.js'
import { initials } from '../lib/dotfont.js'
import { pad, platformCode } from '../lib/platforms.js'
import DotMatrix from './DotMatrix.jsx'
import ScoreMeter from './ScoreMeter.jsx'

// Celda del catálogo. Todo lo que viene de RAWG se pinta como texto (React lo escapa).
// Sin portada, la celda se compone con tipografía de puntos (las iniciales), nunca con un hueco vacío.
export default function GameCard({ game, rank }) {
  const name = asText(game?.name, 'Sin nombre')
  const image = safeImageUrl(game?.background_image)
  const id = safeGameId(game?.id)
  const score = Number.isFinite(game?.metacritic) ? game.metacritic : null
  const platforms = platformNames(game)

  return (
    <article className="card">
      <div className="card-media">
        {image ? (
          <img className="card-image" src={image} alt={`Portada de ${name}`} loading="lazy" />
        ) : (
          <div className="card-empty" role="img" aria-label="Sin portada">
            <DotMatrix text={initials(name)} pitch={9} />
          </div>
        )}
        {rank ? <span className="card-rank mono">#{pad(rank, 3)}</span> : null}
      </div>
      <div className="card-body">
        <h3 className="card-title">{id ? <a className="card-link" href={`#/game/${id}`}>{name}</a> : name}</h3>
        <p className="card-score mono" aria-label="Puntuación Metacritic">
          <ScoreMeter score={score} />
          <strong>{score ?? 'N/D'}</strong>
        </p>
        {platforms.length ? (
          <p className="card-platforms mono" aria-label={`Plataformas: ${platforms.join(', ')}`}>
            {platforms.map(platformCode).join(' · ')}
          </p>
        ) : (
          <p className="card-platforms mono">Plataformas: N/D</p>
        )}
      </div>
    </article>
  )
}
