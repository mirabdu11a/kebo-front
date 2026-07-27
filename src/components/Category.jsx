import React from 'react'

const categories = [
  { id: 1, title: 'Силиконы', image: '/images/categories/silicone.png' },
  { id: 2, title: 'Герметики', image: '/images/categories/germetik.png' },
  { id: 3, title: 'Монтажные клеи', image: '/images/categories/montaj-klei.png' },
  { id: 4, title: 'Плиточные клеи', image: '/images/categories/plitka-klei.png' },
  { id: 5, title: 'Жидкий Фун', image: '/images/categories/jidkiy-fun.png' },
  { id: 6, title: 'Аэрозольные краски', image: '/images/categories/aerozol.png' },
  { id: 7, title: 'Монтажные пены', image: '/images/categories/pena.png' },
  { id: 8, title: 'Смазочные материалы', image: '/images/categories/smazka.png' },
  { id: 9, title: 'Очистители', image: '/images/categories/ochistiteli.png' },
  { id: 10, title: 'Инструменты', image: '/images/categories/instrumenti.png' },
]

export default function Category() {
  return (
    <section className='Category'>
      <div className="container">
        <div className="row">
          <h2 className="section-title">
            Категории
          </h2>

          <div className="category-grid">
            {categories.map((item) => (
              <div className="category-card" key={item.id}>
                <div className="category-card__image">
                  <img src={item.image} alt={item.title} />
                </div>
                <p className="category-card__title">{item.title}</p>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  )
}