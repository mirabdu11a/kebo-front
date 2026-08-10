import { useState, useRef, useEffect } from 'react'

const PHONE_NUMBERS = [
  { label: '+998 97 755 99 69', href: 'tel:+998977559969' },
  { label: '+998 98 812 35 55', href: 'tel:+998988123555' },
]

export default function CallButton() {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('touchstart', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('touchstart', handleClickOutside)
    }
  }, [])

  return (
    <div className={`CallButton ${open ? 'CallButton--open' : ''}`} ref={wrapperRef}>
      <ul className="CallButton__list">
        {PHONE_NUMBERS.map((item, i) => (
          <li
            key={item.href}
            className="CallButton__item"
            style={{ transitionDelay: open ? `${i * 60}ms` : '0ms' }}
          >
            <a href={item.href} className="CallButton__link">
              <span className="CallButton__number">{item.label}</span>
            </a>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="CallButton__toggle"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Yopish" : "Qo'ng'iroq qilish"}
      >
        <span className="CallButton__ring" />
        <span className="CallButton__ring CallButton__ring--delay" />
        <svg
          className="CallButton__icon CallButton__icon--phone"
          width="26" height="26" viewBox="0 0 24 24" fill="none"
        >
          <path
            d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24 11.36 11.36 0 003.57.57 1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.49a1 1 0 011 1 11.36 11.36 0 00.57 3.57 1 1 0 01-.25 1.02l-2.2 2.2z"
            fill="currentColor"
          />
        </svg>
        <svg
          className="CallButton__icon CallButton__icon--close"
          width="20" height="20" viewBox="0 0 24 24" fill="none"
        >
          <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}