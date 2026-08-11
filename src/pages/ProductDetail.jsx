import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useApi } from '../hooks/useApi'
import { fetchProduct } from '../api/endpoints'
import { useLanguage } from '../context/LanguageContext'
import { pickLocale } from '../utils/locale'
import ProductGallery from '../components/ProductGallery'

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
          {/* Marshrut faqat :id ni o'zgartiradi, sahifa o'zi qayta
              o'rnatilmaydi. Hozircha buning ahamiyati yo'q: useApi effekt
              ichida loading'ni true'ga o'tkazadi, shu paytda yuqoridagi
              erta `if (loading) return` skeletonni qaytarib ProductGallery
              ni allaqachon butunlay uzadi — activeIndex shu unmount bilan
              o'zi tozalanadi. key={data.id} bu qayta o'rnatishni aniq
              shartga aylantiradi: endi u ProductDetail loading holatini
              qanday render qilishiga (implicit yon ta'sirga) emas, shu
              key'ga bog'liq — kelajakda loading gate olib tashlansa ham
              galereya to'g'riligi buzilmaydi. */}
          <ProductGallery
            key={data.id}
            images={data.images}
            cover={data.image}
            alt={name}
            productId={data.id}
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
