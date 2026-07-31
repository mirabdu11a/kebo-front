import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useDismissable } from './useDismissable'

function Probe({ open, onClose }) {
  const ref = useDismissable(open, onClose)
  return (
    <div>
      <div ref={ref} data-testid="inside">ichkarida</div>
      <div data-testid="outside">tashqarida</div>
    </div>
  )
}

describe('useDismissable', () => {
  it('ochiq bo\'lganda tashqariga bosilsa onClose chaqiriladi', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<Probe open onClose={onClose} />)

    await user.click(screen.getByTestId('outside'))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('ichkariga bosilsa onClose chaqirilmaydi', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<Probe open onClose={onClose} />)

    await user.click(screen.getByTestId('inside'))

    expect(onClose).not.toHaveBeenCalled()
  })

  it('Escape bosilganda onClose chaqiriladi', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<Probe open onClose={onClose} />)

    await user.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('yopiq bo\'lganda tinglovchi umuman qo\'shilmaydi', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<Probe open={false} onClose={onClose} />)

    await user.click(screen.getByTestId('outside'))
    await user.keyboard('{Escape}')

    expect(onClose).not.toHaveBeenCalled()
  })

  it('unmount da tinglovchilarni olib tashlaydi', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const { unmount } = render(<Probe open onClose={onClose} />)

    unmount()
    await user.keyboard('{Escape}')

    expect(onClose).not.toHaveBeenCalled()
  })

  it('faqat onClose identifikatori o\'zgarganda tinglovchilar qayta ro\'yxatdan o\'tadi', () => {
    const addSpy = vi.spyOn(document, 'addEventListener')
    const removeSpy = vi.spyOn(document, 'removeEventListener')
    const stableOnClose = vi.fn()
    const { rerender } = render(<Probe open onClose={stableOnClose} />)

    addSpy.mockClear()
    removeSpy.mockClear()

    // Barqaror onClose bilan qayta render — tinglovchilar tegilmaydi
    rerender(<Probe open onClose={stableOnClose} />)
    expect(addSpy).not.toHaveBeenCalled()
    expect(removeSpy).not.toHaveBeenCalled()

    // Beqaror (yangi) onClose bilan qayta render — tinglovchilar qayta ro'yxatdan o'tadi
    rerender(<Probe open onClose={() => {}} />)
    expect(addSpy).toHaveBeenCalled()
    expect(removeSpy).toHaveBeenCalled()

    addSpy.mockRestore()
    removeSpy.mockRestore()
  })
})
