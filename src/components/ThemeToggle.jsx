// Interruptor de tema. Es un switch accesible; el punto rojo es el único acento de la cabecera.
export default function ThemeToggle({ theme, onToggle }) {
  const light = theme === 'light'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={light}
      aria-label="Tema claro"
      className="switch"
      onClick={onToggle}
    >
      <span className="switch-knob" aria-hidden="true" />
    </button>
  )
}
