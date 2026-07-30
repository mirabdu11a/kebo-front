// Tanlangan til bo'sh bo'lsa navbat bilan ru, keyin en ga tushadi.
// Sabab: admin panelda kontent-menejer avval ruschani kiritadi, qolgan
// tillar keyinroq to'ldiriladi. Fallback bo'lmasa sayt bo'sh joy ko'rsatadi.
const LANG_FALLBACK = ['ru', 'en']

export function pickLocale(obj, lang, key) {
  if (!obj) return ''
  const order = [lang, ...LANG_FALLBACK.filter((l) => l !== lang)]
  for (const l of order) {
    const value = obj[`${key}_${l}`]
    if (value) return value
  }
  return obj[key] || ''
}
