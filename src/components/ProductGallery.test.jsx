import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProductGallery from './ProductGallery'

const IMAGES = [
  { id: 1, image: 'https://api.kebo-group.uz/media/products/a.png', order: 1 },
  { id: 2, image: 'https://api.kebo-group.uz/media/products/b.png', order: 2 },
]

beforeEach(() => { vi.restoreAllMocks() })

describe('ProductGallery', () => {
  it('birinchi rasmni asosiy qilib ko\'rsatadi', () => {
    render(<ProductGallery images={IMAGES} cover={null} alt="Клей" productId={7} />)

    expect(screen.getByTestId('gallery-main')).toHaveAttribute('src', IMAGES[0].image)
  })

  it('miniatyura bosilganda asosiy rasm almashadi', async () => {
    const user = userEvent.setup()
    render(<ProductGallery images={IMAGES} cover={null} alt="Клей" productId={7} />)

    await user.click(screen.getByTestId('gallery-thumb-1'))

    expect(screen.getByTestId('gallery-main')).toHaveAttribute('src', IMAGES[1].image)
  })

  it('bitta rasmda tasma chizilmaydi', () => {
    render(<ProductGallery images={[IMAGES[0]]} cover={null} alt="Клей" productId={7} />)

    expect(screen.getByTestId('gallery-main')).toBeInTheDocument()
    expect(screen.queryByTestId('gallery-thumbs')).toBeNull()
  })

  it('images bo\'sh bo\'lsa cover rasmiga tushadi', () => {
    render(
      <ProductGallery
        images={[]}
        cover="https://api.kebo-group.uz/media/products/cover.png"
        alt="Клей"
        productId={7}
      />
    )

    expect(screen.getByTestId('gallery-main'))
      .toHaveAttribute('src', 'https://api.kebo-group.uz/media/products/cover.png')
    expect(screen.queryByTestId('gallery-thumbs')).toBeNull()
  })

  it('rasm umuman bo\'lmasa plashka ko\'rsatadi', () => {
    render(<ProductGallery images={[]} cover={null} alt="Клей" productId={7} />)

    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByTestId('detail-placeholder-7')).toBeInTheDocument()
  })

  it('images bor bo\'lsa cover qo\'shimcha element sifatida qo\'shilmaydi', () => {
    // Backend Product.image ni signal orqali images[0] ga teng qilib
    // saqlaydi. Agar cover ham ro'yxatga qo'shilsa, birinchi rasm ikki
    // marta ko'rinardi.
    render(
      <ProductGallery
        images={IMAGES}
        cover={IMAGES[0].image}
        alt="Клей"
        productId={7}
      />
    )

    expect(screen.getAllByRole('img')).toHaveLength(3) // 1 asosiy + 2 miniatyura
  })

  it('images ichidagi bo\'sh (falsy) manzil filtrlanadi, <img src=""> chiqmaydi', () => {
    render(
      <ProductGallery
        images={[IMAGES[0], { id: 3, image: null, order: 3 }]}
        cover={null}
        alt="Клей"
        productId={7}
      />
    )

    expect(screen.getByTestId('gallery-main')).toHaveAttribute('src', IMAGES[0].image)
    // Bo'sh manzil chiqarib tashlangach, haqiqiy manba faqat bitta qoladi —
    // demak tasma umuman chizilmasligi kerak (aks holda src="" filtrsiz
    // qolib, ikkinchi "rasm" sifatida hisoblanardi).
    expect(screen.queryByTestId('gallery-thumbs')).toBeNull()
  })
})
