import { pad } from '../lib/platforms.js'
import DotMatrix from './DotMatrix.jsx'

function Arrow({ dir }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {dir === 'left' ? <path d="M15 5l-7 7 7 7" /> : <path d="M9 5l7 7-7 7" />}
    </svg>
  )
}

export default function Pagination({ page, totalPages = null, hasPrev, hasNext, disabled = false, onPrev, onNext }) {
  return (
    <nav className="pagination" aria-label="Paginación">
      <button type="button" className="round" aria-label="Anterior" onClick={onPrev} disabled={disabled || !hasPrev}>
        <Arrow dir="left" />
      </button>
      <span className="page-readout">
        <span className="sr-only">Página {page}</span>
        <DotMatrix key={page} text={pad(page, 2)} pitch={5} boot />
        {totalPages ? <span className="mono page-total" aria-hidden="true">/ {totalPages}</span> : null}
      </span>
      <button type="button" className="round" aria-label="Siguiente" onClick={onNext} disabled={disabled || !hasNext}>
        <Arrow dir="right" />
      </button>
    </nav>
  )
}
