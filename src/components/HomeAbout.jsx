import React from 'react'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import p1 from '../assets/images/home-about.png'

export default function HomeAbout() {
  const { t } = useTranslation()
  return (
    <section className='HomeAbout'>
      <div className="container">
        <h2 className="section-title">
          {t('aboutSectionTitle')}
        </h2>
        <div className="row">
          <div className="col-md-6 info-block">
            <h3>{t('aboutBrand')}</h3>
            <p>{t('aboutIntro')}</p>
            <NavLink to="/about">
              <button>{t('aboutMore')}</button>
            </NavLink>
          </div>
          <div className="col-md-6">
            <img src={p1} alt="about image" />
          </div>
        </div>
      </div>
    </section>
  )
}
