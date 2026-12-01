import { useEffect, useState } from 'react'
import { errorMessage, getGame } from '../services/rawgClient.js'
import { asText, genreNames, platformNames, safeImageUrl } from '../lib/safe.js'
import StatusMessage from './StatusMessage.jsx'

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

  const back = (
    <a className="back" href="#/">
      ← Volver
    </a>
  )

  if (state.loading) {
    return (
      <section>
        {back}
        <StatusMessage>Cargando ficha…</StatusMessage>
      </section>
    )
  }
  if (state.error) {
    return (
      <section>
        {back}
        <StatusMessage kind="error" onRetry={state.error.kind === 'not_found' ? undefined : () => setReloadKey((k) => k + 1)}>
          {errorMessage(state.error)}
        </StatusMessage>
      </section>
    )
  }

  const { game } = state
  const image = safeImageUrl(game.background_image)
  const genres = genreNames(game)
  const platforms = platformNames(game)
  const description = asText(game.description_raw)
  // RAWG deja marcas de títulos tipo "###Setting" en el texto plano: se quitan solo para que se lea bien.
  const paragraphs = description
    .split(/\n+/)
    .map((p) => p.replace(/^#{1,6}\s*/, '').trim())
    .filter(Boolean)

  return (
    <section className="detail">
      {back}
      <h2>{asText(game.name, 'Sin nombre')}</h2>
      {image && <img className="detail-image" src={image} alt={`Portada de ${asText(game.name)}`} />}
      <dl className="detail-facts">
        <dt>Lanzamiento</dt>
        <dd>{asText(game.released, 'N/D')}</dd>
        <dt>Metacritic</dt>
        <dd>{Number.isFinite(game.metacritic) ? game.metacritic : 'N/D'}</dd>
        <dt>Géneros</dt>
        <dd>{genres.length ? genres.join(', ') : 'N/D'}</dd>
        <dt>Plataformas</dt>
        <dd>{platforms.length ? platforms.join(', ') : 'N/D'}</dd>
      </dl>
      <h3>Descripción</h3>
      {paragraphs.length ? paragraphs.map((p, i) => <p key={i}>{p}</p>) : <p>Sin descripción.</p>}
    </section>
  )
}
