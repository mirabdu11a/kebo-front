// Vite muhit o'zgaruvchilarini build vaqtida singdiradi. Build GitHub
// Actions'da bajariladi, shuning uchun .env.production repoda bo'lishi shart.
// Fallback — kimdir .env ni .gitignore ga qo'shib qo'yganda deploy jimgina
// buzilmasligi uchun.
const BASE_URL = import.meta.env.VITE_API_URL || 'https://api.kebo-group.uz'

// fetch -> ok tekshiruvi -> json bitta joyda. apiGet BASE_URL bilan
// nisbiy yo'lni yig'adi; fetchUrl (endpoints.js) backend qaytargan
// to'liq URL'ni (masalan `next`) o'zgartirmasdan shu yerga uzatadi.
export async function request(url) {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`API ${url} so'rovi ${res.status} bilan tugadi`)
  }
  return res.json()
}

export async function apiGet(path) {
  return request(`${BASE_URL}${path}`)
}

export function mediaUrl(path) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${BASE_URL}${path}`
}
