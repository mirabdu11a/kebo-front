import { apiGet, request } from './client'

export const fetchCategories = () => apiGet('/api/category/')

export function fetchProducts({ category, page } = {}) {
  const params = new URLSearchParams()
  if (category) params.set('category', String(category))
  if (page) params.set('page', String(page))
  const qs = params.toString()
  return apiGet(`/api/product/${qs ? `?${qs}` : ''}`)
}

// Ro'yxat endpointi ProductList serializerini qaytaradi (description va
// galereyasiz), detal endpointi esa to'liq Product serializerini —
// description_* va images[] bilan. Shuning uchun detal sahifasi ro'yxatdan
// kelgan obyekt bilan kifoyalana olmaydi, alohida so'rov shart.
export const fetchProduct = (id) => apiGet(`/api/product/${id}/`)

// Sahifalashda backend to'liq `next` URL qaytaradi — uni shundayligicha
// ishlatamiz, qayta qurmaymiz. fetch/ok-tekshiruv/json mantig'i client.js
// dagi `request` bilan bir joyda saqlanadi, shunda xato xabari ikkalasida
// ham bir xil qoladi.
export const fetchUrl = (url) => request(url)
