import { useEffect, useState } from 'react'

// Rutas por hash: "#/" (listado) y "#/game/<id>" (detalle). Sin librerías de enrutado.
export function parseHash(hash) {
  const match = /^#\/game\/([a-z0-9][a-z0-9-]{0,99})$/.exec(hash ?? '')
  return match ? { name: 'detail', id: match[1] } : { name: 'list' }
}

export function useHashRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}
