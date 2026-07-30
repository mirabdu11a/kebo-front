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

  it('unmount dan keyin setState chaqirilsa ham xato/throw bo\'lmaydi', async () => {
    let resolveIt
    const pending = new Promise((res) => { resolveIt = res })
    const { unmount } = renderHook(() => useApi(() => pending))

    unmount()
    resolveIt([{ id: 1 }])
    await pending

    // hech qanday xato tashlanmasligi kerak (React 19'da unmount qilingan
    // komponentga setState chaqirilishi ogohlantirish chiqarmaydi — bu test
    // shuni emas, balki chaqiruv xavfsiz ekanini, throw bo'lmasligini
    // tekshiradi; asosiy "alive" tekshiruvi quyidagi race-condition
    // testida isbotlanadi).
  })

  it('deps tez-tez o\'zgarsa, sekin (eski) so\'rov natijasi keyingi holatni ustidan yozmaydi', async () => {
    // Bu "unmount'dan keyin setState chaqirmaslik" talabining amaliy holati:
    // deps o'zgarganda oldingi effekt cleanup bo'ladi (o'sha effekt nusxasi
    // uchun "unmount"ga teng), lekin komponentning o'zi hali mounted. Agar
    // `alive` bayrog'i bo'lmasa, kech kelgan eski javob yangi holatni bosib
    // yuboradi — bu haqiqiy va React tomonidan yashirilmaydigan xato.
    let resolveFirst
    const first = new Promise((res) => { resolveFirst = res })
    const fetcher = vi.fn()
      .mockImplementationOnce(() => first)
      .mockImplementationOnce(() => Promise.resolve(['fresh']))

    const { result, rerender } = renderHook(
      ({ id }) => useApi(() => fetcher(id), [id]),
      { initialProps: { id: 1 } }
    )

    rerender({ id: 2 })
    await waitFor(() => expect(result.current.data).toEqual(['fresh']))

    resolveFirst(['stale'])
    // `waitFor` bilan emas — chunki shart allaqachon rost, u zudlik bilan
    // qaytib ketardi va keyinroq kelgan "stale" qiymatni ko'rmay qolardi.
    // Navbat to'liq bo'shashi (drain bo'lishi) uchun makrotask kutamiz,
    // so'ng holatni bir martalik tekshiramiz.
    await new Promise((resolve) => setTimeout(resolve, 0))
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(result.current.data).toEqual(['fresh'])
  })

  it('deps o\'zgarib xato kelsa, oldingi data tozalanadi', async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(['a'])
      .mockRejectedValueOnce(new Error('500'))
    const { result, rerender } = renderHook(
      ({ id }) => useApi(() => fetcher(id), [id]),
      { initialProps: { id: 1 } }
    )

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toEqual(['a'])

    rerender({ id: 2 })
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toBe(null)
    expect(result.current.error).toBeInstanceOf(Error)
  })
})
