import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useApi } from '../hooks/useApi'
import { fetchCategories } from '../api/endpoints'
import { useLanguage } from '../context/LanguageContext'
import { pickLocale } from '../utils/locale'
import { mediaUrl } from '../api/client'
import CategoryImage from './CategoryImage'

// Yuklanish paytida ko'rsatiladigan skeleton kartalar soni. Bu API dagi
// haqiqiy kategoriyalar soniga BOG'LIQ EMAS — faqat "bo'sh joy taxminiy
// ko'rinishi" uchun tanlangan raqam. Productionda hozir 10 ta kategoriya
// bor, lekin ular ko'paysa/kamaysa ham bu qiymatni o'zgartirish shart
// emas — skeleton karta soni haqiqiy ma'lumot sonini va'da qilmaydi.
const SKELETON_COUNT = 10

// Uchala holat (loading/error/success) bir xil qobiqni ishlatadi —
// <section className='Category'> > .container > .row > sarlavha. Qobiq
// bitta joyda saqlansin, aks holda unga qilingan o'zgarish uch joyga
// alohida-alohida ko'chirilishi kerak bo'lar edi.
function CategorySection({ t, children }) {
  return (
    <section className='Category'>
      <div className="container">
        <div className="row">
          <h2 className="section-title">{t('categoriesTitle')}</h2>
          {children}
        </div>
      </div>
    </section>
  )
}

export default function Category() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { data, loading, error } = useApi(fetchCategories)

  if (loading) {
    return (
      <CategorySection t={t}>
        <div className="category-grid" data-testid="category-skeleton">
          {Array.from({ length: SKELETON_COUNT }, (_, i) => (
            <div className="category-card category-card--skeleton" key={i} />
          ))}
        </div>
      </CategorySection>
    )
  }

  if (error) {
    return (
      <CategorySection t={t}>
        <p className="section-error">{t('stateError')}</p>
      </CategorySection>
    )
  }

  // Bo'sh ro'yxatda butun bo'lim yashiriladi — bo'sh sarlavha yaxshi ko'rinmaydi
  if (!data || data.length === 0) return null

  return (
    <CategorySection t={t}>
      <div className="category-grid">
        {data.map((item) => {
          const name = pickLocale(item, language, 'name')
          return (
            <Link
              className="category-card"
              key={item.id}
              to={`/products?category=${item.id}`}
            >
              <div className="category-card__image">
                <CategoryImage src={mediaUrl(item.image)} alt={name} id={item.id} />
              </div>
              <div className="card-body">
                <p className="category-card__title">{name}</p>
              </div>
            </Link>
          )
        })}
      </div>
    </CategorySection>
  )
}
