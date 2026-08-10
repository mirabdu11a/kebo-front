import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { LanguageProvider } from '../context/LanguageContext'
import ProductDetail from './ProductDetail'
import * as endpoints from '../api/endpoints'

const PRODUCT = {
  id: 7, category: 1, code: 'КВ-24',
  name_ru: 'Клей', name_uz: 'Yelim', name_en: 'Adhesive', name_zh: '胶水',
  tizer_ru: 'ПРОФЕССИОНАЛЬНЫЙ', tizer_uz: 'PROFESSIONAL', tizer_en: 'PROFESSIONAL', tizer_zh: '专业级',
  description_ru: 'Двухкомпонентный клейкий набор.', description_uz: '', description_en: '', description_zh: '',
  image: null, order: 1, images: [],
}

// Sahifa useParams orqali id oladi, shuning uchun test ham haqiqiy
// marshrut ichida render qilinadi — MemoryRouter'ga faqat o'rash yetarli
// emas, `:id` segmenti mos kelishi kerak.
const renderDetail = (id = '7') =>
  render(
    <MemoryRouter initialEntries={[`/products/${id}`]}>
      <LanguageProvider>
        <Routes>
          <Route path="/products/:id" element={<ProductDetail />} />
        </Routes>
      </LanguageProvider>
    </MemoryRouter>
  )

beforeEach(() => { localStorage.clear(); vi.restoreAllMocks() })

describe('ProductDetail', () => {
  it('yuklanayotganda skeleton ko\'rsatadi', () => {
    vi.spyOn(endpoints, 'fetchProduct').mockReturnValue(new Promise(() => {}))
    renderDetail()
    expect(screen.getByTestId('detail-skeleton')).toBeInTheDocument()
  })

  it('URL dagi id bilan so\'rov yuboradi', async () => {
    const spy = vi.spyOn(endpoints, 'fetchProduct').mockResolvedValue(PRODUCT)
    renderDetail('7')
    await waitFor(() => expect(spy).toHaveBeenCalledWith('7'))
  })

  it('kod, nom, tizer va tavsifni ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchProduct').mockResolvedValue(PRODUCT)
    renderDetail()

    await waitFor(() => expect(screen.getByText('Клей')).toBeInTheDocument())
    expect(screen.getByText('КВ-24')).toBeInTheDocument()
    expect(screen.getByText('ПРОФЕССИОНАЛЬНЫЙ')).toBeInTheDocument()
    expect(screen.getByText('Двухкомпонентный клейкий набор.')).toBeInTheDocument()
  })

  it('tarjima bo\'sh bo\'lsa ruschaga tushadi', async () => {
    localStorage.setItem('KEBO_LANGUAGE', 'uz')
    vi.spyOn(endpoints, 'fetchProduct').mockResolvedValue(PRODUCT)
    renderDetail()

    // name_uz bor — o'zbekcha chiqadi
    await waitFor(() => expect(screen.getByText('Yelim')).toBeInTheDocument())
    // description_uz bo'sh — ruschaga tushadi
    expect(screen.getByText('Двухкомпонентный клейкий набор.')).toBeInTheDocument()
  })

  it('tizer bo\'sh bo\'lsa nishonni umuman chizmaydi', async () => {
    vi.spyOn(endpoints, 'fetchProduct').mockResolvedValue({
      ...PRODUCT,
      tizer_ru: '', tizer_uz: '', tizer_en: '', tizer_zh: '',
    })
    const { container } = renderDetail()

    await waitFor(() => expect(screen.getByText('Клей')).toBeInTheDocument())
    // Bo'sh nishon ko'k to'rtburchak bo'lib chiqib qolmasligi kerak
    expect(container.querySelector('.professional')).toBeNull()
  })

  it('404 da "topilmadi" xabarini ko\'rsatadi', async () => {
    const notFound = new Error('404')
    notFound.status = 404
    vi.spyOn(endpoints, 'fetchProduct').mockRejectedValue(notFound)
    renderDetail('999')

    await waitFor(() => expect(screen.getByText('Товар не найден.')).toBeInTheDocument())
  })

  it('boshqa xatoda umumiy xato xabarini ko\'rsatadi', async () => {
    const boom = new Error('500')
    boom.status = 500
    vi.spyOn(endpoints, 'fetchProduct').mockRejectedValue(boom)
    renderDetail()

    await waitFor(() =>
      expect(screen.getByText(/Не удалось загрузить/)).toBeInTheDocument())
  })

  it('rasm bo\'lmasa img emas, plashka ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchProduct').mockResolvedValue(PRODUCT)
    renderDetail()

    await waitFor(() => expect(screen.getByText('Клей')).toBeInTheDocument())
    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByTestId('detail-placeholder-7')).toBeInTheDocument()
  })

  it('galereya rasmlarini ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchProduct').mockResolvedValue({
      ...PRODUCT,
      images: [
        { id: 1, image: 'https://api.kebo-group.uz/media/products/a.png', order: 1 },
        { id: 2, image: 'https://api.kebo-group.uz/media/products/b.png', order: 2 },
      ],
    })
    renderDetail()

    await waitFor(() => expect(screen.getByTestId('gallery-main')).toBeInTheDocument())
    expect(screen.getByTestId('gallery-thumbs')).toBeInTheDocument()
  })
})
