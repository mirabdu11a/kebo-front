import React, { useState, useEffect, useRef } from 'react'
import avatar from '../assets/avatar.png'

const reviewsData = [
  {
    id: 1,
    name: 'Paul Ramirez',
    username: '@paul_ramirez',
    rating: 4.9,
    avatar: avatar,
    text: 'Использовали монтажную пену и силиконовые герметики KEBO на нескольких объектах. Продукция полностью оправдала ожидания: удобна в применении, устойчива к влаге и перепадам температуры. Качество соответствует профессиональным требованиям. Будем сотрудничать и дальше.'
  },
  {
    id: 2,
    name: 'Paul Ramirez',
    username: '@paul_ramirez',
    rating: 4.9,
    avatar: avatar,
    text: 'Использовали монтажную пену и силиконовые герметики KEBO на нескольких объектах. Продукция полностью оправдала ожидания: удобна в применении, устойчива к влаге и перепадам температуры. Качество соответствует профессиональным требованиям. Будем сотрудничать и дальше.'
  },
  {
    id: 3,
    name: 'Paul Ramirez',
    username: '@paul_ramirez',
    rating: 4.9,
    avatar: avatar,
    text: 'Использовали монтажную пену и силиконовые герметики KEBO на нескольких объектах. Продукция полностью оправдала ожидания: удобна в применении, устойчива к влаге и перепадам температуры. Качество соответствует профессиональным требованиям. Будем сотрудничать и дальше.'
  },
  {
    id: 4,
    name: 'Paul Ramirez',
    username: '@paul_ramirez',
    rating: 4.9,
    avatar: avatar,
    text: 'Использовали монтажную пену и силиконовые герметики KEBO на нескольких объектах. Продукция полностью оправдала ожидания: удобна в применении, устойчива к влаге и перепадам температуры. Качество соответствует профессиональным требованиям. Будем сотрудничать и дальше.'
  },
]

export default function Reviews() {
  const [itemsPerView, setItemsPerView] = useState(3)
  const [currentIndex, setCurrentIndex] = useState(0)
  const trackRef = useRef(null)

  useEffect(() => {
    const updateItemsPerView = () => {
      if (window.innerWidth <= 576) {
        setItemsPerView(1)
      } else if (window.innerWidth <= 992) {
        setItemsPerView(2)
      } else {
        setItemsPerView(3)
      }
    }

    updateItemsPerView()
    window.addEventListener('resize', updateItemsPerView)
    return () => window.removeEventListener('resize', updateItemsPerView)
  }, [])

  const maxIndex = Math.max(reviewsData.length - itemsPerView, 0)

  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex)
    }
  }, [itemsPerView, maxIndex, currentIndex])

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0))
  }

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex))
  }

  const translateValue = (100 / itemsPerView) * currentIndex

  return (
    <section className='Reviews'>
      <div className="container">
        <h2 className="section-title">
          Отзывы
        </h2>

        <div className="reviews-slider">
          <div className="reviews-slider__viewport">
            <div
              className="reviews-slider__track"
              ref={trackRef}
              style={{
                transform: `translateX(-${translateValue}%)`,
                gridTemplateColumns: `repeat(${reviewsData.length}, ${100 / itemsPerView}%)`
              }}
            >
              {reviewsData.map((review) => (
                <div className="review-card" key={review.id}>
                  <div className="review-card__header">
                    <img src={review.avatar} alt={review.name} className="review-card__avatar" />
                    <div className="review-card__info">
                      <h4 className="review-card__name">{review.name}</h4>
                      <span className="review-card__username">{review.username}</span>
                    </div>
                    <div className="review-card__rating">
                      {review.rating} <span className="star">★</span>
                    </div>
                  </div>
                  <p className="review-card__text">{review.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="reviews-slider__controls">
            <button
              className="slider-btn slider-btn--prev"
              onClick={handlePrev}
              disabled={currentIndex === 0}
            >
              &#8249;
            </button>
            <button
              className="slider-btn slider-btn--next slider-btn--active"
              onClick={handleNext}
              disabled={currentIndex === maxIndex}
            >
              &#8250;
            </button>
          </div>
        </div>

      </div>
    </section>
  )
}