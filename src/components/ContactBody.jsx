import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import site_seal from '../assets/site_seal.png'

const TELEGRAM_BOT_TOKEN = '8964926819:AAEgFOb0khK-iy1xlRNNlcviyCcjX_6wH44'
const TELEGRAM_CHAT_ID = '-1003677178863'

export default function ContactBody() {
  const { t } = useTranslation()

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    message: '',
  })
  const [status, setStatus] = useState('idle') // idle | sending | success | error

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.name || !form.phone) {
      setStatus('error')
      return
    }

    setStatus('sending')

    const text =
      `📩 Yangi murojaat\n\n` +
      `👤 Ism: ${form.name}\n` +
      `📞 Telefon: ${form.phone}\n` +
      `✉️ Email: ${form.email || '-'}\n` +
      `💬 Xabar: ${form.message || '-'}`

    try {
      const res = await fetch(
        `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text,
          }),
        }
      )

      if (!res.ok) throw new Error('Telegram API error')

      setStatus('success')
      setForm({ name: '', phone: '', email: '', message: '' })
    } catch (err) {
      console.error(err)
      setStatus('error')
    }
  }

  return (
    <section className='ContactBody'>
      <img src={site_seal} alt="" className="ContactBody__pattern ContactBody__pattern--left" />
      <img src={site_seal} alt="" className="ContactBody__pattern ContactBody__pattern--right" />
      <div className="container">
        <h2>{t('contactsTitle')}</h2>
        <div className="row">
          <div className="col-md-7">
            <form onSubmit={handleSubmit}>
              <div className="row">

                <h3>{t('contactFormTitle')}</h3>

                <div className="col-md-6 input-block">
                  <p>{t('contactName')}</p>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder={t('contactNamePlaceholder')}
                    required
                  />
                </div>

                <div className="col-md-6 input-block">
                  <p>{t('contactPhone')}</p>
                  <input
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder={t('contactPhonePlaceholder')}
                    required
                  />
                </div>

                <div className="col-md-12 input-block">
                  <p>{t('contactEmailLabel')}</p>
                  <input
                    type="text"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder={t('contactEmailPlaceholder')}
                  />
                </div>

                <div className="col-md-12 input-block">
                  <p>{t('contactMessage')}</p>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder={t('contactMessagePlaceholder')}
                  ></textarea>
                </div>

                <div className="col-12">
                  <button type='submit' disabled={status === 'sending'}>
                    {status === 'sending' ? '...' : t('contactSubmit')}
                  </button>
                  {status === 'success' && (
                    <p style={{ color: 'green', marginTop: 8 }}>
                      {t('formAlert1')}
                    </p>
                  )}
                  {status === 'error' && (
                    <p style={{ color: 'red', marginTop: 8 }}>
                      {t('formAlert2')}
                    </p>
                  )}
                </div>
              </div>
            </form>
          </div>
          <div className="col-md-5 info-blocks">
            <div className="info-blocks__card">
              <h3>{t('contactAddressTitle')} </h3>
              <p>{t('contactAddress')}</p>
            </div>

            <div className="info-blocks__card">
              <h3>{t('contactBlockTitle')} </h3>
              <div className='card-body'>
                <p>{t('footerPhone')}  +998 97 755 99 69</p>
                <p>{t('footerPhone')}  +998 98 812 35 55</p>
              </div>
            </div>

            <div className="info-blocks__card">
              <h3>{t('contactSocial')}</h3>
              <ul>
                <li><a href="https://t.me/kebo_group" target='_blank'><svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="48" height="48" rx="24" fill="#DEE1E3"/>
                  <circle cx="24" cy="24" r="14" fill="url(#paint0_linear_43_483)"/>
                  <path d="M30.9866 18.2088C31.1112 17.4033 30.3454 16.7676 29.6292 17.082L15.3648 23.3448C14.8512 23.5703 14.8888 24.3483 15.4215 24.5179L18.3631 25.4547C18.9246 25.6335 19.5325 25.541 20.0228 25.2023L26.655 20.6203C26.855 20.4821 27.073 20.7665 26.9021 20.9426L22.1281 25.8646C21.665 26.3421 21.7569 27.1512 22.314 27.5005L27.659 30.8523C28.2585 31.2282 29.0297 30.8506 29.1418 30.1261L30.9866 18.2088Z" fill="white"/>
                  <defs>
                  <linearGradient id="paint0_linear_43_483" x1="24" y1="10" x2="24" y2="38" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#37BBFE"/>
                  <stop offset="1" stop-color="#007DBB"/>
                  </linearGradient>
                  </defs>
                  </svg>
                  </a></li>
                {/* <li><a href=""><svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="48" height="48" rx="24" fill="#DEE1E3"/>
                  <path d="M10.2445 17.9411C10.373 15.9623 11.9639 14.4116 13.9445 14.3134C16.8124 14.1714 20.9115 14 24 14C27.0885 14 31.1876 14.1714 34.0555 14.3134C36.0361 14.4116 37.627 15.9623 37.7555 17.9411C37.8786 19.8369 38 22.1697 38 24C38 25.8303 37.8786 28.1631 37.7555 30.0589C37.627 32.0377 36.0361 33.5884 34.0555 33.6866C31.1876 33.8286 27.0885 34 24 34C20.9115 34 16.8124 33.8286 13.9445 33.6866C11.9639 33.5884 10.373 32.0377 10.2445 30.0589C10.1214 28.1631 10 25.8303 10 24C10 22.1697 10.1214 19.8369 10.2445 17.9411Z" fill="#FC0D1B"/>
                  <path d="M21 20V28L29 24L21 20Z" fill="white"/>
                  </svg>
                  </a></li> */}
                <li><a href="https://www.instagram.com/kebo_group" target='_blank'>
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="48" height="48" rx="24" fill="#DEE1E3"/>
                  <rect x="10" y="10" width="28" height="28" rx="6" fill="url(#paint0_radial_43_489)"/>
                  <rect x="10" y="10" width="28" height="28" rx="6" fill="url(#paint1_radial_43_489)"/>
                  <rect x="10" y="10" width="28" height="28" rx="6" fill="url(#paint2_radial_43_489)"/>
                  <path d="M31 18.5C31 19.3284 30.3284 20 29.5 20C28.6716 20 28 19.3284 28 18.5C28 17.6716 28.6716 17 29.5 17C30.3284 17 31 17.6716 31 18.5Z" fill="white"/>
                  <path fill-rule="evenodd" clip-rule="evenodd" d="M24 29C26.7614 29 29 26.7614 29 24C29 21.2386 26.7614 19 24 19C21.2386 19 19 21.2386 19 24C19 26.7614 21.2386 29 24 29ZM24 27C25.6569 27 27 25.6569 27 24C27 22.3431 25.6569 21 24 21C22.3431 21 21 22.3431 21 24C21 25.6569 22.3431 27 24 27Z" fill="white"/>
                  <path fill-rule="evenodd" clip-rule="evenodd" d="M14 23.6C14 20.2397 14 18.5595 14.654 17.2761C15.2292 16.1471 16.1471 15.2292 17.2761 14.654C18.5595 14 20.2397 14 23.6 14H24.4C27.7603 14 29.4405 14 30.7239 14.654C31.8529 15.2292 32.7708 16.1471 33.346 17.2761C34 18.5595 34 20.2397 34 23.6V24.4C34 27.7603 34 29.4405 33.346 30.7239C32.7708 31.8529 31.8529 32.7708 30.7239 33.346C29.4405 34 27.7603 34 24.4 34H23.6C20.2397 34 18.5595 34 17.2761 33.346C16.1471 32.7708 15.2292 31.8529 14.654 30.7239C14 29.4405 14 27.7603 14 24.4V23.6ZM23.6 16H24.4C26.1132 16 27.2777 16.0016 28.1779 16.0751C29.0548 16.1467 29.5032 16.2766 29.816 16.436C30.5686 16.8195 31.1805 17.4314 31.564 18.184C31.7234 18.4968 31.8533 18.9452 31.9249 19.8221C31.9984 20.7223 32 21.8868 32 23.6V24.4C32 26.1132 31.9984 27.2777 31.9249 28.1779C31.8533 29.0548 31.7234 29.5032 31.564 29.816C31.1805 30.5686 30.5686 31.1805 29.816 31.564C29.5032 31.7234 29.0548 31.8533 28.1779 31.9249C27.2777 31.9984 26.1132 32 24.4 32H23.6C21.8868 32 20.7223 31.9984 19.8221 31.9249C18.9452 31.8533 18.4968 31.7234 18.184 31.564C17.4314 31.1805 16.8195 30.5686 16.436 29.816C16.2766 29.5032 16.1467 29.0548 16.0751 28.1779C16.0016 27.2777 16 26.1132 16 24.4V23.6C16 21.8868 16.0016 20.7223 16.0751 19.8221C16.1467 18.9452 16.2766 18.4968 16.436 18.184C16.8195 17.4314 17.4314 16.8195 18.184 16.436C18.4968 16.2766 18.9452 16.1467 19.8221 16.0751C20.7223 16.0016 21.8868 16 23.6 16Z" fill="white"/>
                  <defs>
                  <radialGradient id="paint0_radial_43_489" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(20 31) rotate(-55.3758) scale(25.5196)">
                  <stop stop-color="#B13589"/>
                  <stop offset="0.79309" stop-color="#C62F94"/>
                  <stop offset="1" stop-color="#8A3AC8"/>
                  </radialGradient>
                  <radialGradient id="paint1_radial_43_489" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(19 39) rotate(-65.1363) scale(22.5942)">
                  <stop stop-color="#E0E8B7"/>
                  <stop offset="0.444662" stop-color="#FB8A2E"/>
                  <stop offset="0.71474" stop-color="#E2425C"/>
                  <stop offset="1" stop-color="#E2425C" stop-opacity="0"/>
                  </radialGradient>
                  <radialGradient id="paint2_radial_43_489" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(8.5 11) rotate(-8.1301) scale(38.8909 8.31836)">
                  <stop offset="0.156701" stop-color="#406ADC"/>
                  <stop offset="0.467799" stop-color="#6A45BE"/>
                  <stop offset="1" stop-color="#6A45BE" stop-opacity="0"/>
                  </radialGradient>
                  </defs>
                  </svg>
                  </a></li>
                {/* <li><a href="">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="48" height="48" rx="24" fill="#DEE1E3"/>
                  <circle cx="24" cy="24" r="14" fill="url(#paint0_linear_43_493)"/>
                  <path d="M29.2137 28.2816L29.8356 24.3301H25.9452V21.767C25.9452 20.6857 26.4877 19.6311 28.2302 19.6311H30V16.267C30 16.267 28.3945 16 26.8603 16C23.6548 16 21.5617 17.8929 21.5617 21.3184V24.3301H18V28.2816H21.5617V37.8345C22.2767 37.944 23.0082 38 23.7534 38C24.4986 38 25.2302 37.944 25.9452 37.8345V28.2816H29.2137Z" fill="white"/>
                  <defs>
                  <linearGradient id="paint0_linear_43_493" x1="24" y1="10" x2="24" y2="37.917" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#18ACFE"/>
                  <stop offset="1" stop-color="#0163E0"/>
                  </linearGradient>
                  </defs>
                  </svg>
                  </a></li> */}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}