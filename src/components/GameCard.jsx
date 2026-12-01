import { asText, platformNames, safeGameId, safeImageUrl } from '../lib/safe.js'

// Tarjeta de un juego. Todo lo que viene de RAWG se pinta como texto (React lo escapa).
export default function GameCard({ game }) {
  const name = asText(game?.name, 'Sin nombre')
  const image = safeImageUrl(game?.background_image)
  const id = safeGameId(game?.id)
  const score = Number.isFinite(game?.metacritic) ? game.metacritic : null
  const platforms = platformNames(game)

  return (
    <article className="card">
      {image ? (
        <img className="card-image" src={image} alt={`Portada de ${name}`} loading="lazy" />
      ) : (
        <div className="card-image card-image--empty" role="img" aria-label="Sin portada">
          Sin imagen
        </div>
      )}
      <div className="card-body">
        <h3 className="card-title">
          {id ? <a href={`#/game/${id}`}>{name}</a> : name}
        </h3>
        <p className="card-score" aria-label="Puntuación Metacritic">
          Metacritic: <strong>{score ?? 'N/D'}</strong>
        </p>
        <p className="card-platforms">{platforms.length ? platforms.join(' · ') : 'Plataformas: N/D'}</p>
      </div>
    </article>
  )
}
