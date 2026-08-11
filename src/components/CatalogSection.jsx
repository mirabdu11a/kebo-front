import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router-dom'
import { useApi } from '../hooks/useApi'
import { fetchCategories, fetchProducts, fetchUrl } from '../api/endpoints'
import { useLanguage } from '../context/LanguageContext'
import { pickLocale } from '../utils/locale'
import { mediaUrl } from '../api/client'
import CategoryImage from './CategoryImage'

// Kategoriyalar hali kelmagan paytda sidebar'da ko'rsatiladigan skeleton
// tugmalar soni. Category.jsx dagi SKELETON_COUNT kabi — haqiqiy
// kategoriya soniga bog'liq emas, faqat catalogAll tugmasi bevosita
// 11 ta tugmaga sakramasligi uchun oraliq bosqich (Finding 4).
const SIDEBAR_SKELETON_COUNT = 6

export default function CatalogSection() {
  const { t } = useTranslation()
  const { language } = useLanguage()

  // Filtr lokal state emas, URL da yashaydi: havola ulashsa bo'ladi,
  // sahifa yangilanganda saqlanadi va "orqaga" tugmasi to'g'ri ishlaydi.
  // Bosh sahifadagi kategoriya kartalari ham shu manzilga havola qiladi.
  const [searchParams, setSearchParams] = useSearchParams()
  const rawCategory = searchParams.get('category')
  // Yaroqsiz qiymat ("abc", "-1") -> null, ya'ni "Hammasi". Backend ham
  // raqam bo'lmagan qiymatni e'tiborsiz qoldiradi (views/product.py:
  // `category_id.isdigit()`), shuning uchun ikki tomon bir xil ishlaydi.
  const activeCategory = /^\d+$/.test(rawCategory ?? '') ? Number(rawCategory) : null

  const selectCategory = (id) => {
    // Ikkinchi argument (masalan { replace: true }) uzatilmagani uchun
    // react-router standart bo'yicha tarixga yangi yozuv qo'shadi (push).
    // Aynan shu — brauzerning "orqaga" tugmasi oldingi filtrga qaytarishi.
    setSearchParams(id === null ? {} : { category: String(id) })
  }

  const [items, setItems] = useState([])
  const [next, setNext] = useState(null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [moreError, setMoreError] = useState(null)

  const categories = useApi(fetchCategories)
  const products = useApi(
    () => fetchProducts(activeCategory ? { category: activeCategory } : {}),
    [activeCategory]
  )

  // Har bir kategoriya almashinuvida oshiriladi (muvaffaqiyatli yoki
  // xatoli natijasidan qat'i nazar). "show more" shu qiymatni so'rov
  // boshida ushlab qoladi va javob kelganda taqqoslaydi — agar shu orada
  // kategoriya almashgan bo'lsa (generatsiya boshqa), eski javob
  // e'tiborsiz qoldiriladi. useApi o'zining "alive" bayrog'i bilan xuddi
  // shu muammoni fetch darajasida hal qiladi; bu yerda esa qo'lda
  // boshqariladigan "ko'proq" holati (items/next/loadingMore) uchun xuddi
  // shunday himoya kerak, chunki kategoriya tugmalari hech qachon
  // o'chirilmaydi va eski so'rov davom etayotganda ham bosilishi mumkin.
  const generationRef = useRef(0)
  useEffect(() => {
    generationRef.current += 1
  }, [activeCategory])

  // Filtr o'zgarganda ro'yxat noldan quriladi; "ko'proq" bosilganda qo'shiladi
  useEffect(() => {
    if (!products.data) return
    setItems(products.data.results)
    setNext(products.data.next)
    setLoadingMore(false)
    setMoreError(null)
  }, [products.data])

  const showMore = async () => {
    if (!next) return
    const generation = generationRef.current
    setLoadingMore(true)
    setMoreError(null)
    try {
      const page = await fetchUrl(next)
      // Kutish paytida kategoriya almashgan bo'lsa, bu javob eskirgan —
      // joriy ro'yxatga qo'shilmasligi va "next"ni bosib yubormasligi kerak.
      if (generationRef.current !== generation) return
      setItems((prev) => [...prev, ...page.results])
      setNext(page.next)
    } catch (err) {
      if (generationRef.current === generation) setMoreError(err)
    } finally {
      if (generationRef.current === generation) setLoadingMore(false)
    }
  }

  return (
    <section className='CatalogSection'>
      <div className="container">
        <h2 className="CatalogSection__title">{t('productsTitle')}</h2>

        <div className="CatalogSection__body">
          <aside className="CatalogSection__sidebar">
            <button
              type="button"
              className={
                'CatalogSection__categoryBtn' +
                (activeCategory === null ? ' CatalogSection__categoryBtn--active' : '')
              }
              onClick={() => selectCategory(null)}
            >
              {t('catalogAll')}
            </button>

            {categories.loading
              ? Array.from({ length: SIDEBAR_SKELETON_COUNT }, (_, i) => (
                  <div
                    className="CatalogSection__categoryBtn CatalogSection__categoryBtn--skeleton"
                    key={i}
                    aria-hidden="true"
                  />
                ))
              : (categories.data ?? []).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={
                      'CatalogSection__categoryBtn' +
                      (activeCategory === c.id ? ' CatalogSection__categoryBtn--active' : '')
                    }
                    onClick={() => selectCategory(c.id)}
                  >
                    {pickLocale(c, language, 'name')}
                  </button>
                ))}
          </aside>

          <div className="CatalogSection__content">
            {products.error ? (
              <p className="section-error">{t('stateError')}</p>
            ) : !products.loading && items.length === 0 ? (
              // Productionda hozir count:0 — bu holat har doim shu yerdan
              // ko'rinadi. Yuklanish paytida items ham [] bo'ladi, shuning
              // uchun !products.loading tekshiruvi shart — aks holda bo'sh
              // xabar bir lahza yuklanayotganda ham chaqib ketardi (Finding 4).
              <p className="section-empty">{t('catalogEmpty')}</p>
            ) : (
              <>
                <div className="CatalogSection__grid">
                  {items.map((p) => {
                    const name = pickLocale(p, language, 'name')
                    return (
                      <Link className="ProductCard" key={p.id} to={`/products/${p.id}`}>
                        <div className="ProductCard__imageWrap">
                          <span className="ProductCard__badge">{p.code}</span>
                          <CategoryImage
                            src={mediaUrl(p.image)}
                            alt={name}
                            id={`p${p.id}`}
                            className="ProductCard__placeholder"
                            imgClassName="ProductCard__image"
                            testIdPrefix="product-placeholder"
                          />
                        </div>
                        <p className="ProductCard__title">{name}</p>
                      </Link>
                    )
                  })}
                </div>

                {next && (
                  <div className="CatalogSection__more">
                    <button
                      type="button"
                      className="CatalogSection__moreBtn"
                      onClick={showMore}
                      disabled={loadingMore}
                    >
                      {loadingMore ? t('stateLoading') : t('catalogShowMore')}
                    </button>
                    {moreError && <p className="section-error">{t('stateError')}</p>}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
