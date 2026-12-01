export default function Pagination({ page, hasPrev, hasNext, disabled = false, onPrev, onNext }) {
  return (
    <nav className="pagination" aria-label="Paginación">
      <button type="button" onClick={onPrev} disabled={disabled || !hasPrev}>
        Anterior
      </button>
      <span>Página {page}</span>
      <button type="button" onClick={onNext} disabled={disabled || !hasNext}>
        Siguiente
      </button>
    </nav>
  )
}
