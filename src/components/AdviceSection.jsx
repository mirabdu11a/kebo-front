import React from 'react'
import img1 from '../assets/advice1.png'
import img2 from '../assets/advice2.png'
import img3 from '../assets/advice3.png'
import img4 from '../assets/advice4.png'
import img5 from '../assets/advice5.png'
import img6 from '../assets/advice6.png'

const advices = [
  { id: 1, image: img1, title: 'Для плитки', area: 'a' },
  { id: 2, image: img2, title: 'Для монтажных работ', area: 'b' },
  { id: 3, image: img3, title: 'Для сантехники', area: 'c' },
  { id: 4, image: img4, title: 'Для окон и герметизации', area: 'd' },
  { id: 5, image: img5, title: 'Для гипсокартона', area: 'e' },
  { id: 6, image: img6, title: 'Для фасадных работ', area: 'f' },
]

export default function AdviceSection() {
  return (
    <section className='AdviceSection'>
      <div className="container">
        <h2 className="section-title">Области применения</h2>

        <div className="advice-grid">
          {advices.map((item) => (
            <div
              className={`advice-card advice-card--${item.area}`}
              key={item.id}
            >
              <img src={item.image} alt={item.title} className="advice-card__img" />
              <div className="advice-card__overlay">
                <p className="advice-card__title">{item.title}</p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}