import React from 'react'
import img1 from '../assets/images/about1.png'
import img2 from '../assets/images/about2.png'
import img3 from '../assets/images/about3.png'
import img4 from '../assets/images/about4.png'
import img5 from '../assets/images/about5.png'

export default function AboutBody() {
  return (
    <section className='AboutBody'>
      <div className="container">
        <div className="row">
          <div className="col-md-6">
            <h3>КЕВО</h3>
            <p>«Кебо Узбекистан» — это магазин, специализирующийся на строительной химии, где вы найдете широкий ассортимент герметиков, клеев, ПВА и других материалов, необходимых для ремонтных и отделочных работ. В магазине представлены товары для керамической плитки, сантехники, монтажа, герметизации швов и других задач, подходящие как для профессионального, так и для домашнего использования. </p>
          </div>

          <div className="col-md-6">
            <img src={img1} alt="about images" />
          </div>
        </div>

        <div className="row">

          <div className="col-md-6">
            <img src={img2} alt="about images" />
          </div>

          <div className="col-md-6">
            <h3>ЦЕННОСТИ НАШЕГО БРЕНДА</h3>
            <p>Каждый продукт KEBO — это символ качества, прочности и профессионализма. Мы предлагаем клиентам не просто товар, а доверие и долгосрочное партнёрство.</p>
          </div>

        </div>

        <div className="row">
          <div className="col-md-6">
            <h3>ШИРОКАЯ ГЕОГРАФИЯ ДОСТАВКИ</h3>
            <p>Продукция KEBO доставляется по всей республике — от крупных строительных баз до небольших магазинов, обеспечивая доступность наших материалов для каждого мастера.</p>
          </div>

          <div className="col-md-6">
            <img src={img3} alt="about images" />
          </div>
        </div>

        <div className="row">

          <div className="col-md-6">
            <img src={img4} alt="about images" />
          </div>

          <div className="col-md-6">
            <h3>СЕРВИС И СОПРОВОЖДЕНИЕ</h3>
            <p>Наша команда всегда рядом — от консультации до доставки. Оперативность и клиентоориентированность — часть философии бренда KEBO.</p>
          </div>

        </div>

        <div className="row">
          <div className="col-md-6">
            <h3>НАША КОМАНДА</h3>
            <p>За брендом KEBO стоят профессионалы, преданные своему делу. Мы открыты к сотрудничеству и всегда готовы ответить на ваши вопросы.</p>
          </div>

          <div className="col-md-6">
            <img src={img5} alt="about images" />
          </div>
        </div>

      </div>
    </section>
  )
}
