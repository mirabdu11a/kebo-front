import React from 'react'
import img1 from '../assets/images/detail-product.png'

export default function ProductDetail() {
  return (
    <div className='ProductDetail'>
      <div className="container">
        <h2 className='section-title'>О товаре</h2>
        <div className="row">
          <div className="col-md-6">
            <img src={img1} alt="product detail image" />
          </div>

          <div className="col-md-6">
            <h4 className='model'><span>МОДЕЛЬ:</span> КВ-200, 400, 500</h4>
            <h4 className='name'>КЛЕЙ</h4>
            <div className='professional'>
              ПРОФЕССИОНАЛЬНЫЙ
            </div>
            <p className='description'>Двухкомпонентный клейкий набор, состоящий из цианоакрилатного клея и активатора-аэрозоля. Разработан специально для сверхбыстрой фиксации и прочного соединения в деревообработке, мебельном производстве, а также при склеивании различных материалов.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
