import { useState } from 'react'
import Filters from './components/Filters.jsx'
import GameDetail from './components/GameDetail.jsx'
import GameGrid from './components/GameGrid.jsx'
import Pagination from './components/Pagination.jsx'
import { useGames } from './hooks/useGames.js'
import { useHashRoute } from './hooks/useHashRoute.js'

const INITIAL = { page: 1, search: '', genres: '', platforms: '' }

export default function App() {
  const route = useHashRoute()
  // El estado del listado vive aquí para conservarse al abrir y cerrar una ficha.
  const [query, setQuery] = useState(INITIAL)
  const list = useGames(query)

  // Cambiar búsqueda o filtros siempre vuelve a la página 1.
  const update = (patch) => setQuery((q) => ({ ...q, ...patch, page: 1 }))

  return (
    <main className="app">
      <h1>Explorador de videojuegos</h1>
      {route.name === 'detail' ? (
        <GameDetail id={route.id} />
      ) : (
        <>
          <Filters
            search={query.search}
            genres={query.genres}
            platforms={query.platforms}
            onSearch={(search) => update({ search })}
            onGenres={(genres) => update({ genres })}
            onPlatforms={(platforms) => update({ platforms })}
            onClear={() => setQuery(INITIAL)}
          />
          <GameGrid games={list.games} loading={list.loading} error={list.error} onRetry={list.reload} />
          <Pagination
            page={query.page}
            hasPrev={list.hasPrev}
            hasNext={list.hasNext}
            disabled={list.loading}
            onPrev={() => setQuery((q) => ({ ...q, page: Math.max(1, q.page - 1) }))}
            onNext={() => setQuery((q) => ({ ...q, page: q.page + 1 }))}
          />
        </>
      )}
    </main>
  )
}
