import { useEffect, useState } from 'react'
import { errorMessage, getGame } from '../services/rawgClient.js'
import { asText, genreNames, platformNames, safeImageUrl } from '../lib/safe.js'
import DotMatrix from './DotMatrix.jsx'
import ScoreMeter from './ScoreMeter.jsx'
import StatusMessage from './StatusMessage.jsx'

function BackLink() {
  return (
    <a className="back mono" href="#/">
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 5l-7 7 7 7" />
      </svg>
      Volver
    </a>
  )
}

// Ficha de detalle. La descripción se pide como texto plano (description_raw) y se pinta como texto.
export default function GameDetail({ id }) {
  const [state, setState] = useState({ game: null, loading: true, error: null })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setState({ game: null, loading: true, error: null })
    getGame(id, { signal: controller.signal })
      .then((game) => setState({ game, loading: false, error: null }))
      .catch((error) => {
        if (error?.name === 'AbortError') return
        setState({ game: null, loading: false, error })
      })
    return () => controller.abort()
  }, [id, reloadKey])

  if (state.loading) {
    return (
      <section className="detail">
        <BackLink />
        <StatusMessage busy>Cargando ficha…</StatusMessage>
      </section>
    )
  }
  if (state.error) {
    return (
      <section className="detail">
        <BackLink />
        <StatusMessage kind="error" onRetry={state.error.kind === 'not_found' ? undefined : () => setReloadKey((k) => k + 1)}>
          {errorMessage(state.error)}
        </StatusMessage>
      </section>
    )
  }

  const { game } = state
  const name = asText(game.name, 'Sin nombre')
  const image = safeImageUrl(game.background_image)
  const genres = genreNames(game)
  const platforms = platformNames(game)
  const score = Number.isFinite(game.metacritic) ? game.metacritic : null
  const description = asText(game.description_raw)
  // RAWG deja marcas de títulos tipo "###Setting" en el texto plano: se quitan solo para que se lea bien.
  const paragraphs = description
    .split(/\n+/)
    .map((p) => p.replace(/^#{1,6}\s*/, '').trim())
    .filter(Boolean)

  return (
    <section className="detail">
      <BackLink />
      <header className="detail-head">
        <h2 className="detail-title">{name}</h2>
        <div className="detail-score">
          <DotMatrix
            key={score ?? 'nd'}
            text={score === null ? '--' : String(score)}
            pitch={9}
            boot
            label={score === null ? 'Sin puntuación Metacritic' : `Metacritic ${score}`}
          />
          <ScoreMeter score={score} />
          <span className="mono detail-score-label">Metacritic</span>
        </div>
      </header>
      {image && (
        <figure className="detail-media">
          <img className="detail-image" src={image} alt={`Portada de ${name}`} />
          <i className="crop crop--tl" aria-hidden="true" />
          <i className="crop crop--tr" aria-hidden="true" />
          <i className="crop crop--bl" aria-hidden="true" />
          <i className="crop crop--br" aria-hidden="true" />
        </figure>
      )}
      <dl className="facts">
        <dt className="mono">Lanzamiento</dt>
        <dd>{asText(game.released, 'N/D')}</dd>
        <dt className="mono">Géneros</dt>
        <dd>{genres.length ? genres.join(', ') : 'N/D'}</dd>
        <dt className="mono">Plataformas</dt>
        <dd>{platforms.length ? platforms.join(', ') : 'N/D'}</dd>
      </dl>
      <h3 className="detail-sub">Descripción</h3>
      <div className="prose">
        {paragraphs.length ? paragraphs.map((p, i) => <p key={i}>{p}</p>) : <p>Sin descripción.</p>}
      </div>
    </section>
  )
}
