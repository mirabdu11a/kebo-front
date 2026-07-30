import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useApi } from '../hooks/useApi'
import { fetchCategories, fetchProducts, fetchUrl } from '../api/endpoints'
import { useLanguage } from '../context/LanguageContext'
import { pickLocale } from '../utils/locale'
import { mediaUrl } from '../api/client'
import CategoryImage from './CategoryImage'

export default function CatalogSection() {
  const { t } = useTranslation()
  const { language } = useLanguage()

  const [activeCategory, setActiveCategory] = useState(null) // null = "Hammasi"
  const [items, setItems] = useState([])
  const [next, setNext] = useState(null)
  const [loadingMore, setLoadingMore] = useState(false)

  const categories = useApi(fetchCategories)
  const products = useApi(
    () => fetchProducts(activeCategory ? { category: activeCategory } : {}),
    [activeCategory]
  )

  // Filtr o'zgarganda ro'yxat noldan quriladi; "ko'proq" bosilganda qo'shiladi
  useEffect(() => {
    if (!products.data) return
    setItems(products.data.results)
    setNext(products.data.next)
  }, [products.data])

  const showMore = async () => {
    if (!next) return
    setLoadingMore(true)
    try {
      const page = await fetchUrl(next)
      setItems((prev) => [...prev, ...page.results])
      setNext(page.next)
    } finally {
      setLoadingMore(false)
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
              onClick={() => setActiveCategory(null)}
            >
              {t('catalogAll')}
            </button>

            {(categories.data ?? []).map((c) => (
              <button
                key={c.id}
                type="button"
                className={
                  'CatalogSection__categoryBtn' +
                  (activeCategory === c.id ? ' CatalogSection__categoryBtn--active' : '')
                }
                onClick={() => setActiveCategory(c.id)}
              >
                {pickLocale(c, language, 'name')}
              </button>
            ))}
          </aside>

          <div className="CatalogSection__content">
            {products.error ? (
              <p className="section-error">{t('stateError')}</p>
            ) : (
              <>
                <div className="CatalogSection__grid">
                  {items.map((p) => {
                    const name = pickLocale(p, language, 'name')
                    return (
                      <div className="ProductCard" key={p.id}>
                        <div className="ProductCard__imageWrap">
                          <span className="ProductCard__badge">{p.code}</span>
                          <CategoryImage
                            src={mediaUrl(p.image)}
                            alt={name}
                            id={`p${p.id}`}
                            className="ProductCard__placeholder"
                            testIdPrefix="product-placeholder"
                          />
                        </div>
                        <p className="ProductCard__title">{name}</p>
                      </div>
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
