import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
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

// Haqiqiy ilovada foydalanuvchi mahsulotlar orasida shu marshrut (`Route
// path="/products/:id"`) doirasida o'tadi — react-router element'ni QAYTA
// O'RNATMAYDI, faqat useParams natijasini yangilaydi. Sahifada o'zi
// navigatsiya elementi yo'q, shuning uchun test uchun shu yordamchi kerak:
// u regressiyani (activeIndex eski mahsulotdan qolib ketishi) haqiqiy
// sharoitda — sahifa qayta o'rnatilmasdan — sinaydi.
function GoToProduct({ id }) {
  const navigate = useNavigate()
  return (
    <button data-testid={`go-to-${id}`} onClick={() => navigate(`/products/${id}`)}>
      {`go-to-${id}`}
    </button>
  )
}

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

  it('mahsulot almashganda faol miniatyura eskisidan qolib ketmaydi', async () => {
    // Bu testning maqsadi — foydalanuvchiga ko'rinadigan natijani mixlab
    // qo'yish: mahsulotlar orasida o'tganda galereya yangi mahsulotning
    // BIRINCHI rasmidan boshlanishi kerak, eskisida tanlangan indeksdan
    // emas. Hozircha bu natijani useApi loading holatiga o'tganda
    // ProductDetail'ning erta skeleton return'i ta'minlaydi — u
    // ProductGallery'ni butunlay uzadi; key={data.id} shunga qo'shimcha
    // aniq kafolat. Test ataylab qaysi mexanizm natijani beryapti, shuni
    // ajratmaydi — faqat natijaning o'zini tekshiradi.
    const PRODUCT_A = {
      ...PRODUCT,
      id: 7,
      images: [
        { id: 1, image: 'https://api.kebo-group.uz/media/products/a1.png', order: 1 },
        { id: 2, image: 'https://api.kebo-group.uz/media/products/a2.png', order: 2 },
      ],
    }
    const PRODUCT_B = {
      ...PRODUCT,
      id: 8,
      images: [
        { id: 3, image: 'https://api.kebo-group.uz/media/products/b1.png', order: 1 },
        { id: 4, image: 'https://api.kebo-group.uz/media/products/b2.png', order: 2 },
      ],
    }
    vi.spyOn(endpoints, 'fetchProduct').mockImplementation((id) =>
      Promise.resolve(id === '7' ? PRODUCT_A : PRODUCT_B)
    )

    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/products/7']}>
        <LanguageProvider>
          <GoToProduct id={8} />
          <Routes>
            <Route path="/products/:id" element={<ProductDetail />} />
          </Routes>
        </LanguageProvider>
      </MemoryRouter>
    )

    await waitFor(() => expect(screen.getByTestId('gallery-main'))
      .toHaveAttribute('src', PRODUCT_A.images[0].image))

    // A mahsulotida birinchi (0-indeksli) emas, ikkinchi rasmni tanlaymiz
    await user.click(screen.getByTestId('gallery-thumb-1'))
    expect(screen.getByTestId('gallery-main')).toHaveAttribute('src', PRODUCT_A.images[1].image)

    // Boshqa mahsulotga o'tamiz — shu marshrut ichida, sahifa qayta
    // o'rnatilmaydi
    await user.click(screen.getByTestId('go-to-8'))

    // B mahsulotining BIRINCHI rasmi ko'rinishi kerak, A'da tanlangan
    // 1-indeks emas
    await waitFor(() => expect(screen.getByTestId('gallery-main'))
      .toHaveAttribute('src', PRODUCT_B.images[0].image))
  })
})
