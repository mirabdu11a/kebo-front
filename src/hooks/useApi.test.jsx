import { describe, it, expect, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useApi } from './useApi'

describe('useApi', () => {
  it('boshlanishida loading true bo\'ladi', () => {
    const { result } = renderHook(() => useApi(() => new Promise(() => {})))
    expect(result.current.loading).toBe(true)
    expect(result.current.data).toBe(null)
    expect(result.current.error).toBe(null)
  })

  it('muvaffaqiyatda data to\'ladi va loading o\'chadi', async () => {
    const { result } = renderHook(() => useApi(() => Promise.resolve([{ id: 1 }])))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toEqual([{ id: 1 }])
    expect(result.current.error).toBe(null)
  })

  it('xatoda error to\'ladi va data null qoladi', async () => {
    const boom = new Error('500')
    const { result } = renderHook(() => useApi(() => Promise.reject(boom)))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe(boom)
    expect(result.current.data).toBe(null)
  })

  it('deps o\'zgarganda qayta so\'raydi', async () => {
    const fetcher = vi.fn().mockResolvedValue(['a'])
    const { result, rerender } = renderHook(
      ({ id }) => useApi(() => fetcher(id), [id]),
      { initialProps: { id: 1 } }
    )

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(fetcher).toHaveBeenCalledTimes(1)

    rerender({ id: 2 })
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2))
  })
})
