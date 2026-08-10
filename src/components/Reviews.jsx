import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import avatar from '../assets/avatar.jpg'

const GAP = 5 // reviews-slider__track gap bilan bir xil bo'lishi kerak (scss)

const reviewsData = [
  {
    id: 1,
    name: 'Bekzod Yusupov',
    username: '@bekzod_yusupov',
    rating: 4.9,
    avatar: avatar,
    text: 'Montaj penasini derazalarni o\'rnatishda ishlatdik. Kengayishi bir tekis, teshiklarni to\'liq to\'ldiradi va qotgandan keyin mustahkam bo\'lib qoladi. Narxi ham juda maqbul.',
  },
  {
    id: 2,
    name: 'Nodira Karimova',
    username: '@nodira_karimova',
    rating: 5.0,
    avatar: avatar,
    text: 'Hammom uchun silikon germetik oldim, namlikka juda chidamli ekan. Bir necha oy o\'tsa ham qorayish yoki ajralish yo\'q. Endi faqat shu brendni tavsiya qilaman.',
  },
  {
    id: 3,
    name: 'Jasur Tojiboyev',
    username: '@jasur_tojiboyev',
    rating: 4.8,
    avatar: avatar,
    text: 'Qurilish brigadamiz bir necha loyihada KEBO mahsulotlaridan foydalandi. Ishlatish qulay, tez qotadi va sifat barqaror — har safar bir xil natija.',
  },
  {
    id: 4,
    name: 'Dilnoza Ergasheva',
    username: '@dilnoza_ergasheva',
    rating: 4.7,
    avatar: avatar,
    text: 'Oshxonada plitka choklarini yopish uchun ishlatdim. Rangi vaqt o\'tishi bilan o\'zgarmadi, harorat farqiga ham chidamli chiqdi. Rozi bo\'ldim.',
  },
  {
    id: 5,
    name: 'Sardor Nabiyev',
    username: '@sardor_nabiyev',
    rating: 4.9,
    avatar: avatar,
    text: 'Fasad ishlarida sinab ko\'rdik — sovuqda ham, issiqda ham ishlash sifati o\'zgarmadi. Yopishqoqligi kuchli, uzoq muddat xizmat qiladi degan fikrdamiz.',
  },
]

export default function Reviews() {
  const { t } = useTranslation()
  const [itemsPerView, setItemsPerView] = useState(3)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [containerWidth, setContainerWidth] = useState(0)
  const viewportRef = useRef(null)

  const updateItemsPerView = useCallback(() => {
    if (window.innerWidth <= 576) {
      setItemsPerView(1)
    } else if (window.innerWidth <= 992) {
      setItemsPerView(2)
    } else {
      setItemsPerView(3)
    }
  }, [])

  const measure = useCallback(() => {
    if (viewportRef.current) {
      setContainerWidth(viewportRef.current.offsetWidth)
    }
  }, [])

  useEffect(() => {
    updateItemsPerView()
    measure()

    const handleResize = () => {
      updateItemsPerView()
      measure()
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [updateItemsPerView, measure])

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

  const cardWidth =
    containerWidth > 0
      ? (containerWidth - GAP * (itemsPerView - 1)) / itemsPerView
      : 0

  const translateX = currentIndex * (cardWidth + GAP)

  return (
    <section className='Reviews'>
      <div className="container">
        <h2 className="section-title">
          {t('reviewsTitle')}
        </h2>

        <div className="reviews-slider">
          <div className="reviews-slider__viewport" ref={viewportRef}>
            <div
              className="reviews-slider__track"
              style={{
                display: 'flex',
                gap: `${GAP}px`,
                transform: `translateX(-${translateX}px)`,
              }}
            >
              {reviewsData.map((review) => (
                <div
                  className="review-card"
                  key={review.id}
                  style={{
                    flex: `0 0 ${cardWidth}px`,
                    width: `${cardWidth}px`,
                  }}
                >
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