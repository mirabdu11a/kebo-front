import { useTranslation } from 'react-i18next'
import { useApi } from '../hooks/useApi'
import { fetchCategories } from '../api/endpoints'
import { useLanguage } from '../context/LanguageContext'
import { pickLocale } from '../utils/locale'
import { mediaUrl } from '../api/client'
import CategoryImage from './CategoryImage'

export default function Category() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { data, loading, error } = useApi(fetchCategories)

  if (loading) {
    return (
      <section className='Category'>
        <div className="container">
          <div className="row">
            <h2 className="section-title">{t('categoriesTitle')}</h2>
            <div className="category-grid" data-testid="category-skeleton">
              {Array.from({ length: 10 }, (_, i) => (
                <div className="category-card category-card--skeleton" key={i} />
              ))}
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className='Category'>
        <div className="container">
          <div className="row">
            <h2 className="section-title">{t('categoriesTitle')}</h2>
            <p className="section-error">{t('stateError')}</p>
          </div>
        </div>
      </section>
    )
  }

  // Bo'sh ro'yxatda butun bo'lim yashiriladi — bo'sh sarlavha yaxshi ko'rinmaydi
  if (!data || data.length === 0) return null

  return (
    <section className='Category'>
      <div className="container">
        <div className="row">
          <h2 className="section-title">{t('categoriesTitle')}</h2>

          <div className="category-grid">
            {data.map((item) => {
              const name = pickLocale(item, language, 'name')
              return (
                <div className="category-card" key={item.id}>
                  <div className="category-card__image">
                    <CategoryImage src={mediaUrl(item.image)} alt={name} id={item.id} />
                  </div>
                  <p className="category-card__title">{name}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
