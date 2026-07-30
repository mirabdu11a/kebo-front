import React from 'react'
import { useTranslation } from 'react-i18next'
import img1 from '../assets/advice1.png'
import img2 from '../assets/advice2.png'
import img3 from '../assets/advice3.png'
import img4 from '../assets/advice4.png'
import img5 from '../assets/advice5.png'
import img6 from '../assets/advice6.png'

const advices = [
  { id: 1, image: img1, titleKey: 'adviceTile', area: 'a' },
  { id: 2, image: img2, titleKey: 'adviceMounting', area: 'b' },
  { id: 3, image: img3, titleKey: 'advicePlumbing', area: 'c' },
  { id: 4, image: img4, titleKey: 'adviceWindows', area: 'd' },
  { id: 5, image: img5, titleKey: 'adviceDrywall', area: 'e' },
  { id: 6, image: img6, titleKey: 'adviceFacade', area: 'f' },
]

export default function AdviceSection() {
  const { t } = useTranslation()
  return (
    <section className='AdviceSection'>
      <div className="container">
        <h2 className="section-title">{t('adviceTitle')}</h2>

        <div className="advice-grid">
          {advices.map((item) => (
            <div
              className={`advice-card advice-card--${item.area}`}
              key={item.id}
            >
              <img src={item.image} alt={t(item.titleKey)} className="advice-card__img" />
              <div className="advice-card__overlay">
                <p className="advice-card__title">{t(item.titleKey)}</p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}