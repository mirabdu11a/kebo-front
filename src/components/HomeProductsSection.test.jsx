import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { LanguageProvider } from '../context/LanguageContext'
import HomeProductsSection from './HomeProductsSection'
import * as endpoints from '../api/endpoints'

// HOME_LIMIT = 8 dan ko'proq (10 ta) mahsulot — kesish ishlayotganini
// isbotlash uchun barchasi turli id/nom bilan.
const TEN_PRODUCTS = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  category: 1,
  code: `КВ-${100 + i}`,
  name_ru: `Продукт ${i + 1}`,
  name_uz: '', name_en: '', name_zh: '',
  image: null,
  order: i + 1,
}))

const renderSection = () =>
  render(
    <MemoryRouter>
      <LanguageProvider>
        <HomeProductsSection />
      </LanguageProvider>
    </MemoryRouter>
  )

beforeEach(() => { localStorage.clear(); vi.restoreAllMocks() })

describe('HomeProductsSection', () => {
  it('HOME_LIMIT (8) dan ortiq mahsulotni kesib, faqat 8 tasini ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue({
      count: 10, next: null, previous: null, results: TEN_PRODUCTS,
    })

    renderSection()

    await waitFor(() => expect(screen.getByText('Продукт 1')).toBeInTheDocument())
    expect(screen.getByText('Продукт 8')).toBeInTheDocument()
    expect(screen.queryByText('Продукт 9')).not.toBeInTheDocument()
    expect(screen.queryByText('Продукт 10')).not.toBeInTheDocument()
  })

  it('yuklanayotganda hech narsa render qilmaydi (atayin null)', () => {
    vi.spyOn(endpoints, 'fetchProducts').mockReturnValue(new Promise(() => {}))
    const { container } = renderSection()

    expect(container.querySelector('.HomeProductsSection')).toBeNull()
  })

  it('xatoda hech narsa render qilmaydi (atayin null)', async () => {
    vi.spyOn(endpoints, 'fetchProducts').mockRejectedValue(new Error('500'))
    const { container } = renderSection()

    // Xato holati stateError xabarisiz jimgina yashiriladi — bo'lim
    // umuman DOM'ga chiqmaydi.
    await waitFor(() => expect(endpoints.fetchProducts).toHaveBeenCalled())
    expect(container.querySelector('.HomeProductsSection')).toBeNull()
    expect(screen.queryByText(/Не удалось загрузить/)).not.toBeInTheDocument()
  })

  it('ro\'yxat bo\'sh bo\'lsa bo\'limni yashiradi', async () => {
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue({
      count: 0, next: null, previous: null, results: [],
    })
    const { container } = renderSection()

    await waitFor(() => expect(endpoints.fetchProducts).toHaveBeenCalled())
    expect(container.querySelector('.HomeProductsSection')).toBeNull()
  })

  // CatalogSection.test.jsx'dagi "category emas, o'ziga xos klass va
  // testid" testiga o'xshash — CategoryImage'ning className/testIdPrefix
  // override'i HomeProductsSection'da ham ishlashini mahkamlaydi. Bu yerda
  // yana imgClassName override ham tekshiriladi (Finding 3): rasm bor
  // bo'lganda <img> "product-img__image" klassini olishi kerak.
  it('mahsulot rasmi bo\'lmaganda category emas, o\'ziga xos klass va testid ishlatadi', async () => {
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue({
      count: 1, next: null, previous: null,
      results: [{
        id: 5, category: 1, code: 'КВ-105', name_ru: 'Пятый продукт',
        name_uz: '', name_en: '', name_zh: '', image: null, order: 1,
      }],
    })

    renderSection()
    await waitFor(() => expect(screen.getByText('Пятый продукт')).toBeInTheDocument())

    const placeholder = screen.getByTestId('home-product-placeholder-h5')
    expect(placeholder).toHaveClass('product-img__placeholder')
    expect(placeholder).not.toHaveClass('category-card__placeholder')
    expect(screen.queryByTestId('category-placeholder-h5')).not.toBeInTheDocument()
  })

  it('mahsulot rasmi bo\'lganda <img> "product-img__image" klassini oladi', async () => {
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue({
      count: 1, next: null, previous: null,
      results: [{
        id: 6, category: 1, code: 'КВ-106', name_ru: 'Oltinchi mahsulot',
        name_uz: '', name_en: '', name_zh: '',
        image: 'https://api.kebo-group.uz/media/products/p6.png', order: 1,
      }],
    })

    renderSection()
    await waitFor(() => expect(screen.getByRole('img')).toBeInTheDocument())

    expect(screen.getByRole('img')).toHaveClass('product-img__image')
  })

  it('mahsulot kartasi detal sahifasiga havola qiladi', async () => {
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue({
      count: 10, next: null, previous: null, results: TEN_PRODUCTS,
    })
    renderSection()

    await waitFor(() => expect(screen.getByText('Продукт 1')).toBeInTheDocument())
    // `$` anchori himoya uchun: TEN_PRODUCTS ichida "Продукт 10" ham bor.
    // Hozir HOME_LIMIT=8 uni kesib tashlaydi, lekin limit oshirilsa
    // anchorsiz regex ikkala elementga mos kelib, getByRole "bir nechta
    // element topildi" bilan yiqilardi. Havolaning accessible name'i
    // rasmsiz mahsulotda CategoryImage plashkasi (nomning birinchi harfi),
    // kod va nomdan yig'iladi ("П КВ-100 Продукт 1") — shuning uchun
    // anchor faqat oxiriga qo'yiladi, boshiga emas.
    expect(screen.getByRole('link', { name: /Продукт 1$/ }))
      .toHaveAttribute('href', '/products/1')
  })
})
