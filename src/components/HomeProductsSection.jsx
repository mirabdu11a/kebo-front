import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router-dom'
import { useApi } from '../hooks/useApi'
import { fetchProducts } from '../api/endpoints'
import { useLanguage } from '../context/LanguageContext'
import { pickLocale } from '../utils/locale'
import { mediaUrl } from '../api/client'
import CategoryImage from './CategoryImage'

const HOME_LIMIT = 8

export default function HomeProductsSection() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { data, loading, error } = useApi(() => fetchProducts())

  if (loading || error) return null
  const items = (data?.results ?? []).slice(0, HOME_LIMIT)
  if (items.length === 0) return null

  return (
    <section className='HomeProductsSection'>
      <div className="container">
        <div className="row">
          <h2 className='section-title'>{t('productsTitle')}</h2>

          {items.map((p) => {
            const name = pickLocale(p, language, 'name')
            return (
              <div className="col-md-3 block" key={p.id}>
                <Link className="product-card" to={`/products/${p.id}`}>
                  <div className="product-img">
                    <CategoryImage
                      src={mediaUrl(p.image)}
                      alt={name}
                      id={`h${p.id}`}
                      className="product-img__placeholder"
                      imgClassName="product-img__image"
                      testIdPrefix="home-product-placeholder"
                    />
                    <div className='model'>{p.code}</div>
                  </div>
                  <h3>{name}</h3>
                </Link>
              </div>
            )
          })}

          <div className='btn-block'>
            <NavLink to='/products'>
              <button className='more-btn'>{t('productsViewAll')}</button>
            </NavLink>
          </div>
        </div>
      </div>
    </section>
  )
}
