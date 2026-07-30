// Vite muhit o'zgaruvchilarini build vaqtida singdiradi. Build GitHub
// Actions'da bajariladi, shuning uchun .env.production repoda bo'lishi shart.
// Fallback — kimdir .env ni .gitignore ga qo'shib qo'yganda deploy jimgina
// buzilmasligi uchun.
const BASE_URL = import.meta.env.VITE_API_URL || 'https://api.kebo-group.uz'

export async function apiGet(path) {
  const res = await fetch(`${BASE_URL}${path}`)
  if (!res.ok) {
    throw new Error(`API ${path} so'rovi ${res.status} bilan tugadi`)
  }
  return res.json()
}

export function mediaUrl(path) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${BASE_URL}${path}`
}
