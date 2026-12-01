import { useCallback, useEffect, useState } from 'react'
import { getGames } from '../services/rawgClient.js'

const EMPTY = { games: [], count: null, hasNext: false, hasPrev: false, loading: true, error: null }

// Carga una página de juegos. Cancela la petición anterior si los parámetros cambian.
// "count" es el total de resultados que declara RAWG para esa búsqueda (null mientras no llega el primero).
export function useGames({ page = 1, search = '', genres = '', platforms = '' } = {}) {
  const [state, setState] = useState(EMPTY)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setState((s) => ({ ...s, loading: true, error: null }))

    getGames({ page, search, genres, platforms }, { signal: controller.signal })
      .then((data) => {
        setState({
          games: data.results ?? [],
          count: Number.isFinite(data.count) ? data.count : null,
          hasNext: Boolean(data.next),
          hasPrev: Boolean(data.previous),
          loading: false,
          error: null,
        })
      })
      .catch((error) => {
        if (error?.name === 'AbortError') return
        setState((s) => ({ ...s, games: [], hasNext: false, hasPrev: false, loading: false, error }))
      })

    return () => controller.abort()
  }, [page, search, genres, platforms, reloadKey])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])
  return { ...state, reload }
}
