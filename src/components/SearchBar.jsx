import { useEffect, useRef, useState } from 'react'

export const SEARCH_DEBOUNCE_MS = 400

// Campo de búsqueda con debounce: solo avisa cuando el usuario deja de escribir.
// El texto nunca se interpreta como HTML; viaja codificado como parámetro de consulta.
export default function SearchBar({ value, onSearch, delay = SEARCH_DEBOUNCE_MS }) {
  const [text, setText] = useState(value)
  const latest = useRef({ value, onSearch })
  latest.current = { value, onSearch }

  useEffect(() => {
    const clean = text.trim()
    if (clean === latest.current.value) return undefined
    const timer = setTimeout(() => latest.current.onSearch(clean), delay)
    return () => clearTimeout(timer)
  }, [text, delay])

  // Si el valor cambia desde fuera (por ejemplo "Limpiar filtros"), el campo lo refleja.
  useEffect(() => {
    setText(value)
  }, [value])

  return (
    <label className="field field--search">
      <span className="field-label mono">Buscar por nombre</span>
      <input
        type="search"
        value={text}
        maxLength={100}
        placeholder="Ej.: zelda"
        autoComplete="off"
        onChange={(e) => setText(e.target.value)}
      />
    </label>
  )
}
