import { useState } from 'react'
import { mediaUrl } from '../api/client'
import CategoryImage from './CategoryImage'

// Rasmlar ro'yxati aniq shu tartibda hosil bo'ladi:
//   1. images[] bo'sh emas  -> o'shani ishlatamiz (backend `order, id`
//      bo'yicha saralab beradi, frontend qayta saralamaydi)
//   2. images[] bo'sh, cover bor -> bitta elementli ro'yxat
//   3. ikkalasi ham bo'sh -> bo'sh ro'yxat, plashka chiziladi
//
// cover (Product.image) backendda signal orqali images[0] ga teng qilib
// saqlanadi, shuning uchun u QO'SHIMCHA element emas, faqat FALLBACK —
// aks holda birinchi rasm galereyada ikki marta ko'rinardi.
function toSources(images, cover) {
  // .filter(Boolean) — image maydoni bo'sh bo'lsa mediaUrl '' qaytaradi;
  // filtrsiz shu '' <img src="">'ga aylanib joriy sahifani qayta so'raydi
  // va key={src} to'qnashuvi (bir nechta '' bir xil key) xato beradi.
  if (images?.length) return images.map((i) => mediaUrl(i.image)).filter(Boolean)
  const single = mediaUrl(cover)
  return single ? [single] : []
}

export default function ProductGallery({ images, cover, alt, productId }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const sources = toSources(images, cover)

  if (sources.length === 0) {
    return (
      <CategoryImage
        src=""
        alt={alt}
        id={productId}
        className="ProductDetail__placeholder"
        testIdPrefix="detail-placeholder"
      />
    )
  }

  // Bu boshqa holatni himoya qiladi — mahsulot almashishga aloqasi yo'q.
  // sources har doim shu komponent ichida qayta hisoblanadi (masalan
  // props o'zgarganda, lekin komponent qayta yaratilmasa), shuning uchun
  // activeIndex joriy ro'yxat uzunligidan katta bo'lib qolishi mumkin —
  // tekshiruv bo'lmasa shu holatda <img src={undefined}> chiqardi.
  // Mahsulot almashganda ProductGallery'ning butunlay qayta yaratilishi
  // (demak activeIndex'ning 0'ga tushishi) ProductDetail'dagi
  // key={data.id} zimmasida, bu yerda emas.
  const safeIndex = activeIndex < sources.length ? activeIndex : 0

  return (
    <div className="ProductDetail__gallery">
      <img
        className="ProductDetail__image"
        data-testid="gallery-main"
        src={sources[safeIndex]}
        alt={alt}
      />

      {sources.length > 1 && (
        <div className="ProductDetail__thumbs" data-testid="gallery-thumbs">
          {sources.map((src, i) => (
            <button
              type="button"
              key={src}
              data-testid={`gallery-thumb-${i}`}
              className={
                'ProductDetail__thumb' +
                (i === safeIndex ? ' ProductDetail__thumb--active' : '')
              }
              onClick={() => setActiveIndex(i)}
            >
              <img src={src} alt={alt} loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
