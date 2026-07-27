import React, { useState, useEffect } from 'react'
import img1 from '../assets/images/header1.jpg'
import img2 from '../assets/images/header2.jpg'
import img3 from '../assets/images/header3.jpg'
// logo hali qo'shilmagan, shuning uchun import olib tashlandi

const images = [img1, img2, img3]

export default function HomeHeader() {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className='HomeHeader'>
      <div className="container">
        <div className="row align-items-center">
          <div className="col-md-6">
            <div className='header-info'>
              <h2>Создаем надежность в каждой детали строительства.</h2>
              <p>KEBO — надежность, долговечность и качество для любых строительных и монтажных работ.</p>
              <div className='info-buttons'>
                <button className='first-button'>продукты</button>
                <button className='second-button'>Контакты</button>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className='slider-wrapper'>
              <div className='slider-images'>
                {images.map((img, index) => (
                  <img
                    key={index}
                    src={img}
                    alt={`slide-${index}`}
                    className={`slide-img ${index === current ? 'active' : ''}`}
                  />
                ))}
              </div>

              <div className='slider-dots'>
                {images.map((_, index) => (
                  <span
                    key={index}
                    className={`dot ${index === current ? 'active' : ''}`}
                    onClick={() => setCurrent(index)}
                  ></span>
                ))}
              </div>
            </div> 
          </div>
        </div>
      </div>
    </div>
  )
}