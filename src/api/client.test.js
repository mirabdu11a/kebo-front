import { describe, it, expect, vi, afterEach } from 'vitest'
import { apiGet, mediaUrl } from './client'

afterEach(() => { vi.restoreAllMocks() })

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
