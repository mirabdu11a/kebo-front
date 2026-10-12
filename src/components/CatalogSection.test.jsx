import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { LanguageProvider } from '../context/LanguageContext'
import CatalogSection from './CatalogSection'
import * as endpoints from '../api/endpoints'

const CATEGORIES = [
  { id: 1, name_ru: 'Силиконы', name_uz: 'Silikonlar', name_en: 'Silicones', name_zh: '硅胶', image: null, order: 1 },
  { id: 2, name_ru: 'Герметики', name_uz: 'Germetiklar', name_en: 'Sealants', name_zh: '密封胶', image: null, order: 2 },
]

const page1 = {
  count: 17, next: 'https://api.kebo-group.uz/api/product/?page=2', previous: null,
  results: [{
    id: 1, category: 1, code: 'КВ-101',
    name_ru: 'Санитарный силикон', name_uz: 'Sanitar silikon', name_en: 'Sanitary silicone', name_zh: '卫生硅胶',
    tizer_ru: '', tizer_uz: '', tizer_en: '', tizer_zh: '',
    image: null, order: 1,
  }],
}

const page2 = {
  count: 17, next: null, previous: 'https://api.kebo-group.uz/api/product/',
  results: [{
    id: 2, category: 1, code: 'КВ-102',
    name_ru: 'Второй продукт', name_uz: '', name_en: '', name_zh: '',
    tizer_ru: '', tizer_uz: '', tizer_en: '', tizer_zh: '',
    image: null, order: 2,
  }],
}

// 2-kategoriya ("Германики") uchun birinchi sahifa — 1-kategoriyanikidan
// butunlay boshqa mahsulot va o'zining "next"i bilan. Filtr almashtirilganda
// ro'yxat NOLDAN qurilishini (append emas, replace) shu fixture orqali
// isbotlaymiz: agar implementatsiya qo'shsa, 1-kategoriya mahsuloti ham
// ko'rinib qolaveradi.
const pageBFirst = {
  count: 5, next: 'https://api.kebo-group.uz/api/product/?category=2&page=2', previous: null,
  results: [{
    id: 3, category: 2, code: 'КВ-201',
    name_ru: 'Товар категории B', name_uz: '', name_en: '', name_zh: '',
    tizer_ru: '', tizer_uz: '', tizer_en: '', tizer_zh: '',
    image: null, order: 1,
  }],
}

const renderCatalog = (initialUrl = '/products') =>
  render(
    <MemoryRouter initialEntries={[initialUrl]}>
      <LanguageProvider>
        <CatalogSection />
      </LanguageProvider>
    </MemoryRouter>
  )

beforeEach(() => { localStorage.clear(); vi.restoreAllMocks() })

describe('CatalogSection', () => {
  it('kategoriyalar va mahsulotlarni ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)

    renderCatalog()

    await waitFor(() => expect(screen.getByText('Санитарный силикон')).toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Силиконы' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Все' })).toBeInTheDocument()
  })

  it('kategoriya tanlanganda filtr bilan qayta so\'raydi va ro\'yxatni ALMASHTIRADI', async () => {
    const user = userEvent.setup()
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    const products = vi.spyOn(endpoints, 'fetchProducts').mockImplementation(
      ({ category } = {}) => Promise.resolve(category === 2 ? pageBFirst : page1)
    )

    renderCatalog()
    await waitFor(() => expect(screen.getByText('Санитарный силикон')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Герметики' }))

    await waitFor(() =>
      expect(products).toHaveBeenLastCalledWith({ category: 2 }))

    // Ro'yxat qo'shilmaydi — to'liq almashtiriladi: eski (1-kategoriya)
    // mahsulot ekrandan yo'qoladi, yangisi (2-kategoriya) paydo bo'ladi.
    await waitFor(() => expect(screen.getByText('Товар категории B')).toBeInTheDocument())
    expect(screen.queryByText('Санитарный силикон')).not.toBeInTheDocument()
  })

  it('"Показать больше" keyingi sahifani qo\'shadi', async () => {
    const user = userEvent.setup()
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)
    vi.spyOn(endpoints, 'fetchUrl').mockResolvedValue(page2)

    renderCatalog()
    await waitFor(() => expect(screen.getByText('Санитарный силикон')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Показать больше' }))

    await waitFor(() => expect(screen.getByText('Второй продукт')).toBeInTheDocument())
    // birinchi sahifa saqlanib qoladi
    expect(screen.getByText('Санитарный силикон')).toBeInTheDocument()
  })

  it('next null bo\'lsa "Показать больше" ko\'rinmaydi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page2)

    renderCatalog()
    await waitFor(() => expect(screen.getByText('Второй продукт')).toBeInTheDocument())

    expect(screen.queryByRole('button', { name: 'Показать больше' })).not.toBeInTheDocument()
  })

  it('mahsulot xatosida xabar ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockRejectedValue(new Error('500'))

    renderCatalog()
    await waitFor(() =>
      expect(screen.getByText(/Не удалось загрузить/)).toBeInTheDocument())
  })

  // Review topilmasi (Finding 4): productionda hozir count:0 — bo'sh
  // grid o'rniga tarjima qilingan xabar chiqishi kerak, sahifa butunlay
  // bo'sh qolmasligi uchun.
  it('mahsulotlar ro\'yxati bo\'sh bo\'lsa tarjima qilingan xabar ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue({
      count: 0, next: null, previous: null, results: [],
    })

    renderCatalog()

    await waitFor(() =>
      expect(screen.getByText('Товары появятся здесь в ближайшее время.')).toBeInTheDocument())
    // Bo'sh grid emas, xabar ko'rsatiladi
    expect(document.querySelector('.CatalogSection__grid')).toBeNull()
  })

  // Kategoriyalar hali kelmagan paytda sidebar "Все"dan to'g'ridan-to'g'ri
  // 11 tugmaga sakramasligi kerak — oraliqda skeleton tugmalar turadi.
  it('kategoriyalar yuklanayotganda sidebar skeleton tugmalar ko\'rsatadi', () => {
    vi.spyOn(endpoints, 'fetchCategories').mockReturnValue(new Promise(() => {}))
    vi.spyOn(endpoints, 'fetchProducts').mockReturnValue(new Promise(() => {}))

    const { container } = renderCatalog()

    expect(screen.getByRole('button', { name: 'Все' })).toBeInTheDocument()
    expect(container.querySelectorAll('.CatalogSection__categoryBtn--skeleton').length).toBeGreaterThan(0)
  })

  // CategoryImage endi className/testIdPrefix qabul qiladi (Task 6 review
  // topilmasi). Agar CatalogSection ularni uzatmasa, har bir mahsulot
  // kartasi sukut bo'yicha 'category-card__placeholder' klassini va
  // 'category-placeholder-*' testid'ni meros qilib oladi — bu yolg'on,
  // chunki bu karta kategoriya emas, mahsulot. Shu holatni mahkamlaymiz.
  it('mahsulot rasmi bo\'lmaganda category emas, o\'ziga xos klass va testid ishlatadi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)

    renderCatalog()
    await waitFor(() => expect(screen.getByText('Санитарный силикон')).toBeInTheDocument())

    const placeholder = screen.getByTestId('product-placeholder-p1')
    expect(placeholder).toHaveClass('ProductCard__placeholder')
    expect(placeholder).not.toHaveClass('category-card__placeholder')
    expect(screen.queryByTestId('category-placeholder-p1')).not.toBeInTheDocument()
  })

  // Review topilmasi (Finding 1): "show more" so'rovi kutilayotganda
  // foydalanuvchi kategoriyani almashtirsa, eski so'rov keyinroq javob
  // qaytarganda uning natijasi joriy (yangi) ro'yxatga sizib chiqmasligi
  // va joriy "next" kursorini bosib yubormasligi kerak.
  it('eski kategoriyaning kechikkan "show more" javobi joriy kategoriya ro\'yxatiga sizib chiqmaydi', async () => {
    const user = userEvent.setup()
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockImplementation(
      ({ category } = {}) => Promise.resolve(category === 2 ? pageBFirst : page1)
    )

    let resolveStale
    const staleShowMore = new Promise((resolve) => { resolveStale = resolve })
    vi.spyOn(endpoints, 'fetchUrl').mockReturnValue(staleShowMore)

    renderCatalog()
    await waitFor(() => expect(screen.getByText('Санитарный силикон')).toBeInTheDocument())

    // 1-kategoriya uchun "show more" bosiladi — javob hali kelmagan
    await user.click(screen.getByRole('button', { name: 'Показать больше' }))

    // Javob kelmasdan turib 2-kategoriyaga o'tiladi
    await user.click(screen.getByRole('button', { name: 'Герметики' }))
    await waitFor(() => expect(screen.getByText('Товар категории B')).toBeInTheDocument())
    // 2-kategoriyaning o'z "next"i bor — tugma ko'rinishi kerak
    expect(screen.getByRole('button', { name: 'Показать больше' })).toBeInTheDocument()

    // Endi 1-kategoriyaning eski (kechikkan) so'rovi javob qaytaradi
    await act(async () => {
      resolveStale(page2)
      await staleShowMore
    })

    // Eski javobning mahsuloti joriy (2-kategoriya) ro'yxatiga qo'shilmagan
    expect(screen.queryByText('Второй продукт')).not.toBeInTheDocument()
    expect(screen.getByText('Товар категории B')).toBeInTheDocument()
    // "next" ham eski javob bilan bosib yuborilmagan — 2-kategoriyaning
    // o'z "next"i saqlanib, tugma hali ko'rinadi
    expect(screen.getByRole('button', { name: 'Показать больше' })).toBeInTheDocument()
  })

  // Review topilmasi (Finding 3): "show more" muvaffaqiyatsiz bo'lsa xato
  // yutilib ketmasligi, xabar ko'rsatilishi va tugma qayta urinish uchun
  // ishlatilaveradigan bo'lishi kerak.
  it('"Показать больше" muvaffaqiyatsiz bo\'lsa xato ko\'rsatadi va qayta urinishga ruxsat beradi', async () => {
    const user = userEvent.setup()
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)
    vi.spyOn(endpoints, 'fetchUrl').mockRejectedValue(new Error('500'))

    renderCatalog()
    await waitFor(() => expect(screen.getByText('Санитарный силикон')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Показать больше' }))

    await waitFor(() =>
      expect(screen.getByText(/Не удалось загрузить/)).toBeInTheDocument())

    // Birinchi sahifa saqlanib qoladi, tugma qayta urinish uchun yoqilgan
    expect(screen.getByText('Санитарный силикон')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Показать больше' })).toBeEnabled()
  })

  it('mahsulot kartasi detal sahifasiga havola qiladi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)

    renderCatalog()

    await waitFor(() =>
      expect(screen.getByText('Санитарный силикон')).toBeInTheDocument())
    expect(screen.getByRole('link', { name: /Санитарный силикон/ }))
      .toHaveAttribute('href', '/products/1')
  })

  it('URL dagi ?category bilan ochilganda o\'sha filtr bilan so\'raydi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    const spy = vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(pageBFirst)

    renderCatalog('/products?category=2')

    await waitFor(() => expect(spy).toHaveBeenCalledWith({ category: 2 }))
    // `spy` chaqiruvni so'rov yuborilgan zahoti qayd qiladi — javob hali
    // holatga yozilmagan bo'lishi mumkin, shuning uchun DOM tekshiruvi ham
    // waitFor ichida (fayldagi boshqa shunga o'xshash testlar kabi).
    await waitFor(() =>
      expect(screen.getByText('Товар категории B')).toBeInTheDocument())
  })

  it('sidebar tugmasi bosilganda URL yangilanadi', async () => {
    const user = userEvent.setup()
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)

    renderCatalog()
    await waitFor(() => expect(screen.getByText('Герметики')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Герметики' }))

    await waitFor(() =>
      expect(endpoints.fetchProducts).toHaveBeenCalledWith({ category: 2 }))
  })

  it('yaroqsiz ?category qiymati "Hammasi" deb qabul qilinadi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    const spy = vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)

    renderCatalog('/products?category=abc')

    // Filtrsiz so'rov — backend ham raqam bo'lmagan qiymatni e'tiborsiz
    // qoldiradi, ikki tomon bir xil ishlashi kerak.
    await waitFor(() => expect(spy).toHaveBeenCalledWith({}))
  })

  it('manfiy ?category qiymati ham "Hammasi" deb qabul qilinadi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    const spy = vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)

    renderCatalog('/products?category=-1')

    // "-1" — `Number()` bilan naiv tekshiruvni "tuzatib o'tadigan" qiymat:
    // Number("-1") === -1, bu falsy EMAS, shuning uchun `Number(x) || null`
    // uni haqiqiy kategoriya deb qabul qilib oladi. Faqat `/^\d+$/` shakli
    // buni rad etadi — xuddi backenddagi `isdigit()` kabi (manfiy son
    // isdigit() uchun ham false).
    await waitFor(() => expect(spy).toHaveBeenCalledWith({}))
  })
})
