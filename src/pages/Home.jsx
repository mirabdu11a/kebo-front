import React from 'react'
import HomeHeader from '../components/HomeHeader'
import InfoNumbers from '../components/InfoNumbers'
import Category from '../components/Category'
import AdviceSection from '../components/AdviceSection'
import HomeProductsSection from '../components/HomeProductsSection'
import HomeAbout from '../components/HomeAbout'
import Reviews from '../components/Reviews'
import ContactSection from '../components/ContactSection'

export default function Home() {
  return (
    <>
      <div className='pattern-bg'></div>
      <HomeHeader/>
      <InfoNumbers/>
      <Category/>
      <AdviceSection/>
      <HomeProductsSection/>
      <HomeAbout/>
      <Reviews/>
      <ContactSection/>
    </>
  )
}
