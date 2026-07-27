import React from 'react'
import p1 from '../assets/images/product.png'

export default function HomeProductsSection() {
  return (
    <section className='HomeProductsSection'>
      <div className="container">
        <div className="row">
          <h2 className='section-title'>
            Наша продукция
          </h2>
          <div className="col-md-3 block">
            <div className="product-card">
              <div className="product-img">
                <img src={p1} alt="product-image" />
                <div className='model'>КВ-24</div>
              </div>
              <h3>Санитаричный силикон</h3>
            </div>
          </div>

          <div className="col-md-3 block">
            <div className="product-card">
              <div className="product-img">
                <img src={p1} alt="product-image" />
                <div className='model'>КВ-24</div>
              </div>
              <h3>Санитаричный силикон</h3>
            </div>
          </div>

          <div className="col-md-3 block">
            <div className="product-card">
              <div className="product-img">
                <img src={p1} alt="product-image" />
                <div className='model'>КВ-24</div>
              </div>
              <h3>Санитаричный силикон</h3>
            </div>
          </div>

          <div className="col-md-3 block">
            <div className="product-card">
              <div className="product-img">
                <img src={p1} alt="product-image" />
                <div className='model'>КВ-24</div>
              </div>
              <h3>Санитаричный силикон</h3>
            </div>
          </div>

          <div className="col-md-3 block">
            <div className="product-card">
              <div className="product-img">
                <img src={p1} alt="product-image" />
                <div className='model'>КВ-24</div>
              </div>
              <h3>Санитаричный силикон</h3>
            </div>
          </div>

          <div className="col-md-3 block">
            <div className="product-card">
              <div className="product-img">
                <img src={p1} alt="product-image" />
                <div className='model'>КВ-24</div>
              </div>
              <h3>Санитаричный силикон</h3>
            </div>
          </div>

          <div className="col-md-3 block">
            <div className="product-card">
              <div className="product-img">
                <img src={p1} alt="product-image" />
                <div className='model'>КВ-24</div>
              </div>
              <h3>Санитаричный силикон</h3>
            </div>
          </div>

          <div className="col-md-3 block">
            <div className="product-card">
              <div className="product-img">
                <img src={p1} alt="product-image" />
                <div className='model'>КВ-24</div>
              </div>
              <h3>Санитаричный силикон</h3>
            </div>
          </div>
          <div className='btn-block'>
            <button className='more-btn'>Посмотреть все</button>
          </div>
        </div>
      </div>
    </section>
  )
}
