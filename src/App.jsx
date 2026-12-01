import { useState } from 'react'
import DotMatrix from './components/DotMatrix.jsx'
import Filters from './components/Filters.jsx'
import GameDetail from './components/GameDetail.jsx'
import GameGrid from './components/GameGrid.jsx'
import Pagination from './components/Pagination.jsx'
import ThemeToggle from './components/ThemeToggle.jsx'
import { useGames } from './hooks/useGames.js'
import { useHashRoute } from './hooks/useHashRoute.js'
import { useTheme } from './hooks/useTheme.js'
import { PAGE_SIZE } from './services/rawgClient.js'

const INITIAL = { page: 1, search: '', genres: '', platforms: '' }

export default function App() {
  const route = useHashRoute()
  const { theme, toggle } = useTheme()
  // El estado del listado vive aquí para conservarse al abrir y cerrar una ficha.
  const [query, setQuery] = useState(INITIAL)
  const list = useGames(query)

  // Cambiar búsqueda o filtros siempre vuelve a la página 1.
  const update = (patch) => setQuery((q) => ({ ...q, ...patch, page: 1 }))

  const countText = list.count === null ? '------' : String(list.count)
  const totalPages = list.count ? Math.ceil(list.count / PAGE_SIZE) : null

  return (
    <>
      <div className="loadbar" data-active={list.loading && route.name === 'list'} aria-hidden="true" />
      <main className="app">
        <header className="top">
          <h1 className="wordmark">
            <span className="sr-only">Explorador de videojuegos</span>
            <DotMatrix text="JUEGOS" pitch={12} boot />
          </h1>
          <div className="top-side">
            <ThemeToggle theme={theme} onToggle={toggle} />
            <p className="readout" role="status">
              <DotMatrix key={countText} text={countText} pitch={5} boot label={list.count === null ? undefined : `${list.count.toLocaleString('es-ES')} juegos`} />
              <span className="mono readout-label" aria-hidden="true">títulos</span>
            </p>
          </div>
        </header>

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
            <GameGrid
              games={list.games}
              loading={list.loading}
              error={list.error}
              onRetry={list.reload}
              startRank={(query.page - 1) * PAGE_SIZE + 1}
            />
            <Pagination
              page={query.page}
              totalPages={totalPages}
              hasPrev={list.hasPrev}
              hasNext={list.hasNext}
              disabled={list.loading}
              onPrev={() => setQuery((q) => ({ ...q, page: Math.max(1, q.page - 1) }))}
              onNext={() => setQuery((q) => ({ ...q, page: q.page + 1 }))}
            />
          </>
        )}
      </main>
    </>
  )
}
