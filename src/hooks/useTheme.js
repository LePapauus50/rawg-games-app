import { useEffect, useState } from 'react'

const KEY = 'tema'

function readSaved() {
  try {
    const value = window.localStorage.getItem(KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null // sin almacenamiento (modo privado, bloqueado): se sigue sin recordar
  }
}

function systemTheme() {
  try {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

// Tema oscuro o claro. Por defecto el del sistema; si el usuario lo cambia, se recuerda (si se puede).
export function useTheme() {
  const [theme, setTheme] = useState(() => readSaved() ?? systemTheme())

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try {
      window.localStorage.setItem(KEY, next)
    } catch {
      // nada: el tema solo dura esta visita
    }
  }

  return { theme, toggle }
}
