import { useCallback, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import logo from '../assets/logo.svg'
import { useLanguage } from '../context/LanguageContext'
import { LANGUAGES } from '../i18n'
import { useDismissable } from '../hooks/useDismissable'

export default function Navbar() {
  const { t } = useTranslation()
  const { language, changeLanguage } = useLanguage()
  const [langOpen, setLangOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const closeLang = useCallback(() => setLangOpen(false), [])
  const langRef = useDismissable(langOpen, closeLang)

  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const menuRef = useDismissable(menuOpen, closeMenu)

  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0]

  const select = (code) => {
    changeLanguage(code)
    setLangOpen(false)
  }

  // Ikkala dropdown bir vaqtda ochiq bo'lmasligi uchun har biri ochilishda
  // ikkinchisini yopadi.
  const toggleLang = () => {
    setLangOpen((v) => !v)
    setMenuOpen(false)
  }

  const toggleMenu = () => {
    setMenuOpen((v) => !v)
    setLangOpen(false)
  }

  return (
    <nav className='Navbar'>
      <div className="container">
        {/*
          menuRef `nav-body` ga biriktirilgan, `<ul id="nav-menu">` ga emas.
          Sabab: hamburger tugmasi `.nav-contacts` ichida, ya'ni `<ul>`
          tashqarisida joylashgan. Agar ref faqat `<ul>` ga biriktirilsa,
          tugmani bosish useDismissable uchun "tashqariga bosish" hisoblanadi
          (mousedown click dan oldin ishlaydi) va onClose ochilgan menyuni
          darhol yopib, toggleMenu uni qayta ochib qo'yishi mumkin. `nav-body`
          ham `<ul>` ni, ham tugmani o'z ichiga oladi, shuning uchun ikkalasi
          ham "ichkari" hisoblanadi — xuddi til dropdowni uchun `langRef` ning
          `.language` ga (tugma va menyuni birga qamrab) biriktirilgani kabi.
        */}
        <div className="nav-body" ref={menuRef}>
          <img src={logo} alt="kebo logo" />

          <ul
            id="nav-menu"
            data-testid="nav-menu"
            className={'nav-links' + (menuOpen ? ' nav-links--open' : '')}
          >
            <li><NavLink to='/' onClick={closeMenu}>{t('navHome')}</NavLink></li>
            <li><NavLink to='/about' onClick={closeMenu}>{t('navAbout')}</NavLink></li>
            <li><NavLink to='/products' onClick={closeMenu}>{t('navCatalog')}</NavLink></li>
            <li><NavLink to='/contact' onClick={closeMenu}>{t('navContacts')}</NavLink></li>
          </ul>

          <div className='nav-contacts'>
            <div className='language' ref={langRef}>
              <button
                type="button"
                className='language__toggle'
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                onClick={toggleLang}
              >
                <img className='language__flag' src={current.flag} alt="" />
                <span className='language__label'>{current.label}</span>
              </button>

              {langOpen && (
                <ul className='language__menu' role="listbox">
                  {LANGUAGES.map((l) => (
                    <li key={l.code}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={l.code === language}
                        className={
                          'language__option' +
                          (l.code === language ? ' language__option--active' : '')
                        }
                        onClick={() => select(l.code)}
                      >
                        <img className='language__flag' src={l.flag} alt="" />
                        <span>{l.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <a href="tel:+998977559969">
              <div className='phone-number'>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M21.9999 16.9201V19.9201C22.0011 20.1986 21.944 20.4743 21.8324 20.7294C21.7209 20.9846 21.5572 21.2137 21.352 21.402C21.1468 21.5902 20.9045 21.7336 20.6407 21.8228C20.3769 21.912 20.0973 21.9452 19.8199 21.9201C16.7428 21.5857 13.7869 20.5342 11.1899 18.8501C8.77376 17.3148 6.72527 15.2663 5.18993 12.8501C3.49991 10.2413 2.44818 7.27109 2.11993 4.1801C2.09494 3.90356 2.12781 3.62486 2.21643 3.36172C2.30506 3.09859 2.4475 2.85679 2.6347 2.65172C2.82189 2.44665 3.04974 2.28281 3.30372 2.17062C3.55771 2.05843 3.83227 2.00036 4.10993 2.0001H7.10993C7.59524 1.99532 8.06573 2.16718 8.43369 2.48363C8.80166 2.80008 9.04201 3.23954 9.10993 3.7201C9.23656 4.68016 9.47138 5.62282 9.80993 6.5301C9.94448 6.88802 9.9736 7.27701 9.89384 7.65098C9.81408 8.02494 9.6288 8.36821 9.35993 8.6401L8.08993 9.9101C9.51349 12.4136 11.5864 14.4865 14.0899 15.9101L15.3599 14.6401C15.6318 14.3712 15.9751 14.1859 16.3491 14.1062C16.723 14.0264 17.112 14.0556 17.4699 14.1901C18.3772 14.5286 19.3199 14.7635 20.2799 14.8901C20.7657 14.9586 21.2093 15.2033 21.5265 15.5776C21.8436 15.9519 22.0121 16.4297 21.9999 16.9201Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                +998 97 755 99 69
              </div>
            </a>

            <button
              type="button"
              className='nav-toggle'
              aria-label={t('navMenuToggle')}
              aria-expanded={menuOpen}
              aria-controls="nav-menu"
              onClick={toggleMenu}
            >
              <span className='nav-toggle__bar' />
              <span className='nav-toggle__bar' />
              <span className='nav-toggle__bar' />
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
