import { errorMessage } from '../services/rawgClient.js'
import GameCard from './GameCard.jsx'
import StatusMessage from './StatusMessage.jsx'

export default function GameGrid({ games, loading, error, onRetry }) {
  if (error) {
    return (
      <StatusMessage kind="error" onRetry={onRetry}>
        {errorMessage(error)}
      </StatusMessage>
    )
  }
  if (loading) return <StatusMessage>Cargando juegos…</StatusMessage>
  if (!games.length) return <StatusMessage>No se encontraron juegos.</StatusMessage>

  return (
    <div className="grid">
      {games.map((game) => (
        <GameCard key={game.id} game={game} />
      ))}
    </div>
  )
}
