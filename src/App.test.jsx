import { render, screen } from '@testing-library/react'
import App from './App.jsx'

describe('App', () => {
  it('muestra el título', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /explorador de videojuegos/i })).toBeInTheDocument()
  })
})
