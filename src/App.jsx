import './App.scss'
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import About from './pages/About'
import Contact from './pages/Contact'
import Products from './pages/Products'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import YandexMap from './components/YandexMap'
import CallButton from './components/CallButton'
import ScrollToTop from './components/ScrollToTop'
import ProductDetail from './pages/ProductDetail'


function App() {

  return (
    <>
      <ScrollToTop/>
      <Navbar/>
      
      <Routes>
        <Route index element={<Home />} />
        <Route path='/about' element={<About />} />
        <Route path='/products' element={<Products/>} />
        <Route path='/contact' element={<Contact />} />
        <Route path='/products-detail' element={<ProductDetail />} />

      </Routes>
      <Footer/>
    </>
  )
}

export default App
