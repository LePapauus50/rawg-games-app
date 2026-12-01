// Mensaje de estado (cargando, vacío, error). "busy" añade tres puntos que respiran; el texto siempre se lee.
export default function StatusMessage({ kind = 'info', busy = false, children, onRetry }) {
  return (
    <div className={`status status--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      {busy && (
        <span className="status-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
      <p>{children}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>
          Reintentar
        </button>
      )}
    </div>
  )
}
