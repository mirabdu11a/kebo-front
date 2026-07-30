import React from 'react'
import logo from '../assets/logo.svg'
import { NavLink } from 'react-router-dom'
import uzFlag from '../assets/uz.svg'
import gbFlag from '../assets/gb.svg'
import ruFlag from '../assets/ru.svg'
import cnFlag from '../assets/cn.svg'

export default function Navbar() {
  return (
    <nav className='Navbar'>
      <div className="container">
        <div className="nav-body">
          <img src={logo} alt="kebo logo" />

          <ul className="nav-links">
            <li><NavLink to='/'>Home</NavLink></li>
            <li><NavLink to='/about'>О компании</NavLink></li>
            <li><NavLink to='/products'>Каталог</NavLink></li>
            <li><NavLink to='/contact'>Контакты</NavLink></li>

          </ul>

          <div className='nav-contacts'>
            <div className='language'>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                <g clip-path="url(#clip0_2008_597)">
                  <path d="M12 24C18.6274 24 24 18.6274 24 12C24 5.37258 18.6274 0 12 0C5.37258 0 0 5.37258 0 12C0 18.6274 5.37258 24 12 24Z" fill="#F0F0F0"/>
                  <path d="M23.2541 16.1735C23.7365 14.8735 24.0005 13.4674 24.0005 11.9996C24.0005 10.5317 23.7365 9.12567 23.2541 7.82568H0.746879C0.264535 9.12567 0.000488281 10.5317 0.000488281 11.9996C0.000488281 13.4674 0.264535 14.8735 0.746879 16.1735L12.0005 17.2169L23.2541 16.1735Z" fill="#0052B4"/>
                  <path d="M12.0002 23.9995C17.1598 23.9995 21.5583 20.743 23.2538 16.1733H0.746582C2.4421 20.743 6.84061 23.9995 12.0002 23.9995Z" fill="#D80027"/>
                </g>
                <rect x="0.5" y="0.5" width="23" height="23" rx="11.5" stroke="#143D60"/>
                <defs>
                  <clipPath id="clip0_2008_597">
                    <rect width="24" height="24" rx="12" fill="white"/>
                  </clipPath>
                </defs>
              </svg>
              ру
            </div>

            <a href="tel:+998977559969">
              <div className='phone-number'>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M21.9999 16.9201V19.9201C22.0011 20.1986 21.944 20.4743 21.8324 20.7294C21.7209 20.9846 21.5572 21.2137 21.352 21.402C21.1468 21.5902 20.9045 21.7336 20.6407 21.8228C20.3769 21.912 20.0973 21.9452 19.8199 21.9201C16.7428 21.5857 13.7869 20.5342 11.1899 18.8501C8.77376 17.3148 6.72527 15.2663 5.18993 12.8501C3.49991 10.2413 2.44818 7.27109 2.11993 4.1801C2.09494 3.90356 2.12781 3.62486 2.21643 3.36172C2.30506 3.09859 2.4475 2.85679 2.6347 2.65172C2.82189 2.44665 3.04974 2.28281 3.30372 2.17062C3.55771 2.05843 3.83227 2.00036 4.10993 2.0001H7.10993C7.59524 1.99532 8.06573 2.16718 8.43369 2.48363C8.80166 2.80008 9.04201 3.23954 9.10993 3.7201C9.23656 4.68016 9.47138 5.62282 9.80993 6.5301C9.94448 6.88802 9.9736 7.27701 9.89384 7.65098C9.81408 8.02494 9.6288 8.36821 9.35993 8.6401L8.08993 9.9101C9.51349 12.4136 11.5864 14.4865 14.0899 15.9101L15.3599 14.6401C15.6318 14.3712 15.9751 14.1859 16.3491 14.1062C16.723 14.0264 17.112 14.0556 17.4699 14.1901C18.3772 14.5286 19.3199 14.7635 20.2799 14.8901C20.7657 14.9586 21.2093 15.2033 21.5265 15.5776C21.8436 15.9519 22.0121 16.4297 21.9999 16.9201Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                +998 97 755 99 69
              </div>
            </a>

          </div>

        </div>
      </div>
    </nav>
  )
}
