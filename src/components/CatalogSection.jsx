import React, { useState } from 'react'
import p1 from '../assets/images/product.png'

const categories = [
  'Все',
  'Силиконы',
  'Герметики',
  'Монтажные клеи',
  'Плиточные клеи',
  'Жидкий Фум',
  'Аэрозольные краски',
  'Монтажные пены',
  'Смазочные материалы',
  'Очистители',
  'Инструменты',
]

const products = Array.from({ length: 16 }, (_, index) => ({
  id: index + 1,
  code: 'КВ-24',
  title: 'Санитаричный силикон',
  image: p1,
}))

export default function CatalogSection() {
  const [activeCategory, setActiveCategory] = useState('Все')
  const [activeProductId, setActiveProductId] = useState(products[0]?.id)

  return (
    <section className='CatalogSection'>
      <div className="container">
        <h2 className="CatalogSection__title">Наша продукция</h2>

        <div className="CatalogSection__body">
          <aside className="CatalogSection__sidebar">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={
                  'CatalogSection__categoryBtn' +
                  (activeCategory === category ? ' CatalogSection__categoryBtn--active' : '')
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </aside>

          <div className="CatalogSection__content">
            <div className="CatalogSection__grid">
              {products.map((product) => (
                <button
                  type="button"
                  key={product.id}
                  className={
                    'ProductCard' +
                    (activeProductId === product.id ? ' ProductCard--active' : '')
                  }
                  onClick={() => setActiveProductId(product.id)}
                >
                  <div className="ProductCard__imageWrap">
                    <span className="ProductCard__badge">{product.code}</span>
                    <img src={product.image} alt={product.title} className="ProductCard__image" />
                  </div>
                  <p className="ProductCard__title">{product.title}</p>
                </button>
              ))}
            </div>

            <div className="CatalogSection__more">
              <button type="button" className="CatalogSection__moreBtn">
                Показать больше
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
