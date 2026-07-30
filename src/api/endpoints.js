import { apiGet } from './client'

export const fetchCategories = () => apiGet('/api/category/')

export function fetchProducts({ category, page } = {}) {
  const params = new URLSearchParams()
  if (category) params.set('category', String(category))
  if (page) params.set('page', String(page))
  const qs = params.toString()
  return apiGet(`/api/product/${qs ? `?${qs}` : ''}`)
}

// Sahifalashda backend to'liq `next` URL qaytaradi — uni shundayligicha
// ishlatamiz, qayta qurmaymiz.
export async function fetchUrl(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`API ${url} so'rovi ${res.status} bilan tugadi`)
  return res.json()
}
