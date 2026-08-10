import React from 'react'
import { useTranslation } from 'react-i18next'
import img1 from '../assets/images/about1.png'
import img2 from '../assets/images/about2.png'
import img3 from '../assets/images/about3.png'
import img4 from '../assets/images/about4.png'
import img5 from '../assets/images/about5.png'

export default function AboutBody() {
  const { t } = useTranslation()
  return (
    <section className='AboutBody'>
      <div className="container">
        <div className="row reverse">
          <div className="col-md-6">
            <h3>{t('aboutBrand')}</h3>
            <p>{t('aboutIntro')}</p>
          </div>

          <div className="col-md-6">
            <img src={img1} alt="about images" />
          </div>
        </div>

        <div className="row">

          <div className="col-md-6">
            <img src={img2} alt="about images" />
          </div>

          <div className="col-md-6">
            <h3>{t('aboutValuesTitle')}</h3>
            <p>{t('aboutValuesText')}</p>
          </div>

        </div>

        <div className="row reverse">
          <div className="col-md-6">
            <h3>{t('aboutGeoTitle')}</h3>
            <p>{t('aboutGeoText')}</p>
          </div>

          <div className="col-md-6">
            <img src={img3} alt="about images" />
          </div>
        </div>

        <div className="row">

          <div className="col-md-6">
            <img src={img4} alt="about images" />
          </div>

          <div className="col-md-6">
            <h3>{t('aboutServiceTitle')}</h3>
            <p>{t('aboutServiceText')}</p>
          </div>

        </div>

        <div className="row reverse">
          <div className="col-md-6">
            <h3>{t('aboutTeamTitle')}</h3>
            <p>{t('aboutTeamText')}</p>
          </div>

          <div className="col-md-6">
            <img src={img5} alt="about images" />
          </div>
        </div>

      </div>
    </section>
  )
}
