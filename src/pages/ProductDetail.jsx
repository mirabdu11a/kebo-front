import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useApi } from '../hooks/useApi'
import { fetchProduct } from '../api/endpoints'
import { useLanguage } from '../context/LanguageContext'
import { pickLocale } from '../utils/locale'
import { mediaUrl } from '../api/client'
import CategoryImage from '../components/CategoryImage'

// Uchala holat (loading/error/success) bir xil qobiqni ishlatadi, xuddi
// Category.jsx dagidek — qobiqqa qilingan o'zgarish uch joyga alohida
// ko'chirilmasin.
function DetailShell({ children }) {
  return (
    <div className='ProductDetail'>
      <div className="container">{children}</div>
    </div>
  )
}

export default function ProductDetail() {
  const { id } = useParams()
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { data, loading, error } = useApi(() => fetchProduct(id), [id])

  if (loading) {
    return (
      <DetailShell>
        <div className="ProductDetail__skeleton" data-testid="detail-skeleton" />
      </DetailShell>
    )
  }

  if (error) {
    // 404 — "bunday mahsulot yo'q", boshqasi — "server bilan muammo".
    // Ikkalasini bir xil ko'rsatish foydalanuvchini chalg'itardi: birinchi
    // holatda qayta urinishning ma'nosi yo'q, ikkinchisida bor.
    return (
      <DetailShell>
        <p className="section-error">
          {error.status === 404 ? t('detailNotFound') : t('stateError')}
        </p>
      </DetailShell>
    )
  }

  if (!data) return null

  const name = pickLocale(data, language, 'name')
  const tizer = pickLocale(data, language, 'tizer')
  const description = pickLocale(data, language, 'description')

  return (
    <DetailShell>
      <h2 className='section-title'>{t('detailTitle')}</h2>
      <div className="row">
        <div className="col-md-6">
          <CategoryImage
            src={mediaUrl(data.image)}
            alt={name}
            id={data.id}
            className="ProductDetail__placeholder"
            imgClassName="ProductDetail__image"
            testIdPrefix="detail-placeholder"
          />
        </div>

        <div className="col-md-6">
          <h4 className='model'><span>{t('detailModel')}</span> {data.code}</h4>
          <h4 className='name'>{name}</h4>
          {/* Nishon faqat tizer to'ldirilgan bo'lsa — bo'sh ko'k
              to'rtburchak chiqib qolmasin */}
          {tizer && <div className='professional'>{tizer}</div>}
          <p className='description'>{description}</p>
        </div>
      </div>
    </DetailShell>
  )
}
