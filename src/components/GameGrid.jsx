import { errorMessage } from '../services/rawgClient.js'
import GameCard from './GameCard.jsx'
import StatusMessage from './StatusMessage.jsx'

export default function GameGrid({ games, loading, error, onRetry, startRank = 1 }) {
  if (error) {
    return (
      <StatusMessage kind="error" onRetry={onRetry}>
        {errorMessage(error)}
      </StatusMessage>
    )
  }
  if (loading) {
    return (
      <StatusMessage busy>Cargando juegos…</StatusMessage>
    )
  }
  if (!games.length) return <StatusMessage>No se encontraron juegos.</StatusMessage>

  return (
    <div className="grid">
      {games.map((game, i) => (
        <GameCard key={game.id} game={game} rank={startRank + i} />
      ))}
    </div>
  )
}
