import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

// Har bir sonni animatsiya qilish uchun alohida komponent
function CountUpNumber({ target, duration = 1500 }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const hasAnimated = useRef(false)

  // target ichidan faqat raqamni va oxiridagi qo'shimcha belgini (masalan "+") ajratib olamiz
  const numericValue = parseInt(target.replace(/\D/g, ''), 10)
  const suffix = target.replace(/[0-9]/g, '') // "+", "%" va h.k.

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true
          animateCount()
        }
      },
      { threshold: 0.5 } // element 50% ko'ringanda ishga tushadi
    )

    if (ref.current) observer.observe(ref.current)

    return () => {
      if (ref.current) observer.unobserve(ref.current)
    }
  }, [])

  const animateCount = () => {
    let startTime = null

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      const currentValue = Math.floor(progress * numericValue)
      setCount(currentValue)

      if (progress < 1) {
        requestAnimationFrame(step)
      } else {
        setCount(numericValue) // aniqlik uchun oxirida to'liq qiymatni qo'yamiz
      }
    }

    requestAnimationFrame(step)
  }

  return <h3 ref={ref}>{count}{suffix}</h3>
}

export default function InfoNumbers() {
  const { t } = useTranslation()
  return (
    <section className='InfoNumbers'>
      <div className="container">
        <div className="row">

          <div className="col-md-3 col-6 info-block">
            <CountUpNumber target="150+" />
            <p>{t('statProducts')}</p>
          </div>

          <div className="col-md-3 col-6 info-block">
            <CountUpNumber target="25+" />
            <p>{t('statCategories')}</p>
          </div>

          <div className="col-md-3 col-6 info-block">
            <CountUpNumber target="150+" />
            <p>{t('statPartners')}</p>
          </div>

          <div className="col-md-3 col-6 info-block">
            <CountUpNumber target="10+" />
            <p>{t('statYears')}</p>
          </div>
        </div>
      </div>
    </section>
  )
}