import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

const renderCatalog = () =>
  render(<LanguageProvider><CatalogSection /></LanguageProvider>)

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

  it('kategoriya tanlanganda filtr bilan qayta so\'raydi', async () => {
    const user = userEvent.setup()
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    const products = vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)

    renderCatalog()
    await waitFor(() => expect(screen.getByText('Санитарный силикон')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Герметики' }))

    await waitFor(() =>
      expect(products).toHaveBeenLastCalledWith({ category: 2 }))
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
})
