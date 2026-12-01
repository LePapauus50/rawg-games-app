import { useState } from 'react'
import GameDetail from './components/GameDetail.jsx'
import GameGrid from './components/GameGrid.jsx'
import Pagination from './components/Pagination.jsx'
import { useGames } from './hooks/useGames.js'
import { useHashRoute } from './hooks/useHashRoute.js'

export default function App() {
  const route = useHashRoute()
  // El estado del listado vive aquí para conservarse al abrir y cerrar una ficha.
  const [page, setPage] = useState(1)
  const list = useGames({ page })

  return (
    <main className="app">
      <h1>Explorador de videojuegos</h1>
      {route.name === 'detail' ? (
        <GameDetail id={route.id} />
      ) : (
        <>
          <GameGrid games={list.games} loading={list.loading} error={list.error} onRetry={list.reload} />
          <Pagination
            page={page}
            hasPrev={list.hasPrev}
            hasNext={list.hasNext}
            disabled={list.loading}
            onPrev={() => setPage((p) => Math.max(1, p - 1))}
            onNext={() => setPage((p) => p + 1)}
          />
        </>
      )}
    </main>
  )
}
