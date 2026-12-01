import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import Pagination from './Pagination.jsx'

describe('Pagination', () => {
  it('desactiva Anterior en la primera página y Siguiente en la última', () => {
    const { rerender } = render(<Pagination page={1} hasPrev={false} hasNext onPrev={() => {}} onNext={() => {}} />)
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeEnabled()
    rerender(<Pagination page={9} hasPrev hasNext={false} onPrev={() => {}} onNext={() => {}} />)
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeEnabled()
  })

  it('llama a onNext y onPrev', async () => {
    const onPrev = vi.fn()
    const onNext = vi.fn()
    render(<Pagination page={2} hasPrev hasNext onPrev={onPrev} onNext={onNext} />)
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    await userEvent.click(screen.getByRole('button', { name: 'Anterior' }))
    expect(onNext).toHaveBeenCalledTimes(1)
    expect(onPrev).toHaveBeenCalledTimes(1)
  })
})
