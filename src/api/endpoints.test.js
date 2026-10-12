import { describe, it, expect, vi, afterEach } from 'vitest'
import { fetchProduct } from './endpoints'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('fetchProduct', () => {
  it('id bilan detal endpointiga so\'rov yuboradi', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true, status: 200, json: async () => ({ id: 7, code: 'КВ-24' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const data = await fetchProduct(7)

    // Oxiridagi slash muhim — DRF router APPEND_SLASH bilan ishlaydi,
    // slashsiz so'rov 301 redirect oladi.
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.kebo-group.uz/api/product/7/')
    expect(data).toEqual({ id: 7, code: 'КВ-24' })
  })
})
