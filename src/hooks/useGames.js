import { useCallback, useEffect, useState } from 'react'
import { getGames } from '../services/rawgClient.js'

// Carga una página de juegos. Cancela la petición anterior si los parámetros cambian.
export function useGames({ page = 1, search = '', genres = '', platforms = '' } = {}) {
  const [state, setState] = useState({ games: [], hasNext: false, hasPrev: false, loading: true, error: null })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setState((s) => ({ ...s, loading: true, error: null }))

    getGames({ page, search, genres, platforms }, { signal: controller.signal })
      .then((data) => {
        setState({
          games: data.results ?? [],
          hasNext: Boolean(data.next),
          hasPrev: Boolean(data.previous),
          loading: false,
          error: null,
        })
      })
      .catch((error) => {
        if (error?.name === 'AbortError') return
        setState({ games: [], hasNext: false, hasPrev: false, loading: false, error })
      })

    return () => controller.abort()
  }, [page, search, genres, platforms, reloadKey])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])
  return { ...state, reload }
}
