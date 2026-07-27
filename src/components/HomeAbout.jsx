import React from 'react'
import { NavLink } from 'react-router-dom'
import p1 from '../assets/images/home-about.png'

export default function HomeAbout() {
  return (
    <section className='HomeAbout'>
      <div className="container">
        <h2 className="section-title">
          О нашей компании
        </h2>
        <div className="row">
          <div className="col-md-6 info-block">
            <h3>КЕВО</h3>
            <p>«Кебо Узбекистан» — это магазин, специализирующийся на строительной химии, где вы найдете широкий ассортимент герметиков, клеев, ПВА и других материалов, необходимых для ремонтных и отделочных работ. В магазине представлены товары для керамической плитки, сантехники, монтажа, герметизации швов и других задач, подходящие как для профессионального, так и для домашнего использования. </p>
            <NavLink to="/about">
              <button>Подробнее</button>
            </NavLink>
          </div>
          <div className="col-md-6">
            <img src={p1} alt="about image" />
          </div>
        </div>
      </div>
    </section>
  )
}
