import { describe, it, expect, vi, afterEach } from 'vitest'
import { apiGet, mediaUrl } from './client'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('apiGet', () => {
  it('BASE_URL ga yo\'lni qo\'shib so\'rov yuboradi', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true, status: 200, json: async () => [{ id: 1 }],
    })
    vi.stubGlobal('fetch', fetchMock)

    const data = await apiGet('/api/category/')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.kebo-group.uz/api/category/')
    expect(data).toEqual([{ id: 1 }])
  })

  it('javob ok bo\'lmasa xato tashlaydi va statusni xabarga qo\'shadi', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false, status: 500, json: async () => ({}),
    }))

    await expect(apiGet('/api/product/')).rejects.toThrow('500')
  })

  it('xato obyektiga status maydonini ilinadi', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false, status: 404, json: async () => ({}),
    }))

    // Detal sahifasi 404 ni "topilmadi" deb, qolganini "xato" deb
    // ko'rsatadi — shuning uchun status matnda emas, maydonda kerak.
    await expect(apiGet('/api/product/999/')).rejects.toMatchObject({ status: 404 })
  })

  it('tarmoq xatosini yutmaydi', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('tarmoq yo\'q')))

    await expect(apiGet('/api/category/')).rejects.toThrow('tarmoq yo\'q')
  })
})

describe('mediaUrl', () => {
  it('absolyut URL ni o\'zgartirmaydi', () => {
    expect(mediaUrl('https://api.kebo-group.uz/media/x.png'))
      .toBe('https://api.kebo-group.uz/media/x.png')
  })

  it('nisbiy yo\'lga BASE_URL qo\'shadi', () => {
    expect(mediaUrl('/media/x.png')).toBe('https://api.kebo-group.uz/media/x.png')
  })

  it('null va bo\'sh qiymat uchun bo\'sh satr qaytaradi', () => {
    expect(mediaUrl(null)).toBe('')
    expect(mediaUrl('')).toBe('')
    expect(mediaUrl(undefined)).toBe('')
  })
})

describe('BASE_URL VITE_API_URL dan o\'qiladi', () => {
  // client.js BASE_URL ni modul yuklanish vaqtida import.meta.env.VITE_API_URL dan
  // o'qiydi, shuning uchun stub qo'yilgandan keyin modulni qayta import qilish kerak —
  // aks holda eski qiymat const ichida qotib qoladi.
  it('VITE_API_URL berilgan bo\'lsa, o\'sha manzil ishlatiladi', async () => {
    vi.stubEnv('VITE_API_URL', 'https://example.test')
    vi.resetModules()
    const { apiGet: apiGetWithStubbedEnv } = await import('./client')

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true, status: 200, json: async () => [],
    })
    vi.stubGlobal('fetch', fetchMock)

    await apiGetWithStubbedEnv('/api/category/')

    expect(fetchMock.mock.calls[0][0]).toBe('https://example.test/api/category/')
  })

  it('VITE_API_URL bo\'lmasa, fallback manzil ishlatiladi', async () => {
    vi.stubEnv('VITE_API_URL', undefined)
    vi.resetModules()
    const { apiGet: apiGetWithoutEnv } = await import('./client')

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true, status: 200, json: async () => [],
    })
    vi.stubGlobal('fetch', fetchMock)

    await apiGetWithoutEnv('/api/category/')

    expect(fetchMock.mock.calls[0][0]).toBe('https://api.kebo-group.uz/api/category/')
  })
})
