import React from 'react'
import ContactSection from '../components/ContactSection'
import Reviews from '../components/Reviews'
import HomeProductsSection from '../components/HomeProductsSection'
import InfoNumbers from '../components/InfoNumbers'
import AboutBody from '../components/AboutBody'

export default function About() {
  return (
    <>
      <AboutBody/>
      <InfoNumbers/>
      <HomeProductsSection/>
      <Reviews/>
      <ContactSection/>
    </>
  )
}
