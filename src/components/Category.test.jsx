import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { LanguageProvider } from '../context/LanguageContext'
import Category from './Category'
import * as endpoints from '../api/endpoints'

const CATEGORIES = [
  { id: 1, name_ru: 'Силиконы', name_uz: 'Silikonlar', name_en: 'Silicones', name_zh: '硅胶',
    image: 'https://api.kebo-group.uz/media/categories/s.png', order: 1 },
  { id: 2, name_ru: 'Герметики', name_uz: '', name_en: '', name_zh: '',
    image: null, order: 2 },
]

const renderCategory = () =>
  render(
    <MemoryRouter>
      <LanguageProvider>
        <Category />
      </LanguageProvider>
    </MemoryRouter>
  )

beforeEach(() => { localStorage.clear(); vi.restoreAllMocks() })

describe('Category', () => {
  it('yuklanayotganda skeleton ko\'rsatadi', () => {
    vi.spyOn(endpoints, 'fetchCategories').mockReturnValue(new Promise(() => {}))
    renderCategory()
    expect(screen.getByTestId('category-skeleton')).toBeInTheDocument()
  })

  it('kategoriyalarni joriy tilda ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    renderCategory()

    await waitFor(() => expect(screen.getByText('Силиконы')).toBeInTheDocument())
    expect(screen.getByText('Герметики')).toBeInTheDocument()
  })

  it('tarjima bo\'sh bo\'lsa ruschaga tushadi', async () => {
    localStorage.setItem('KEBO_LANGUAGE', 'uz')
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    renderCategory()

    // 1-kategoriyaning uz tarjimasi bor
    await waitFor(() => expect(screen.getByText('Silikonlar')).toBeInTheDocument())
    // 2-kategoriyaniki yo'q — ruscha ko'rinadi
    expect(screen.getByText('Герметики')).toBeInTheDocument()
  })

  it('rasm null bo\'lsa img emas, placeholder ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    renderCategory()

    await waitFor(() => expect(screen.getByText('Герметики')).toBeInTheDocument())

    const images = screen.getAllByRole('img')
    expect(images).toHaveLength(1)
    expect(images[0]).toHaveAttribute('src', CATEGORIES[0].image)
    expect(screen.getByTestId('category-placeholder-2')).toBeInTheDocument()
  })

  it('xatoda xabar ko\'rsatadi va yiqilmaydi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockRejectedValue(new Error('500'))
    renderCategory()

    await waitFor(() =>
      expect(screen.getByText(/Не удалось загрузить/)).toBeInTheDocument())
  })

  it('ro\'yxat bo\'sh bo\'lsa bo\'limni yashiradi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue([])
    const { container } = renderCategory()

    await waitFor(() => expect(container.querySelector('.Category')).toBeNull())
  })

  it('karta filtrlangan katalogga havola qiladi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    renderCategory()

    await waitFor(() => expect(screen.getByText('Силиконы')).toBeInTheDocument())

    expect(screen.getByRole('link', { name: /Силиконы/ }))
      .toHaveAttribute('href', '/products?category=1')
    expect(screen.getByRole('link', { name: /Герметики/ }))
      .toHaveAttribute('href', '/products?category=2')
  })
})
