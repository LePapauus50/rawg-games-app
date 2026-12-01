import { useEffect, useState } from 'react'
import { getGenres, getPlatforms } from '../services/rawgClient.js'
import { asText } from '../lib/safe.js'
import SearchBar from './SearchBar.jsx'

function toOptions(data, valueKey) {
  const list = Array.isArray(data?.results) ? data.results : []
  return list
    .map((item) => ({ value: asText(item?.[valueKey]), label: asText(item?.name) }))
    .filter((o) => o.value && o.label)
}

// Buscador + filtros de género y plataforma. Las opciones se cargan de RAWG a través del proxy.
export default function Filters({ search, genres, platforms, onSearch, onGenres, onPlatforms, onClear }) {
  const [options, setOptions] = useState({ genres: [], platforms: [], failed: false })

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([getGenres({ signal: controller.signal }), getPlatforms({ signal: controller.signal })])
      .then(([g, p]) => setOptions({ genres: toOptions(g, 'slug'), platforms: toOptions(p, 'id'), failed: false }))
      .catch((error) => {
        if (error?.name === 'AbortError') return
        setOptions({ genres: [], platforms: [], failed: true })
      })
    return () => controller.abort()
  }, [])

  const active = Boolean(search || genres || platforms)

  return (
    <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
      <SearchBar value={search} onSearch={onSearch} />
      <label className="field">
        <span className="field-label mono">Género</span>
        <select value={genres} onChange={(e) => onGenres(e.target.value)}>
          <option value="">Todos</option>
          {options.genres.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span className="field-label mono">Plataforma</span>
        <select value={platforms} onChange={(e) => onPlatforms(e.target.value)}>
          <option value="">Todas</option>
          {options.platforms.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <button type="button" className="btn" onClick={onClear} disabled={!active}>
        Limpiar filtros
      </button>
      {options.failed && (
        <p className="filters-note mono" role="status">
          No se pudieron cargar los filtros.
        </p>
      )}
    </form>
  )
}
