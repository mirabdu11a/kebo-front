import { useEffect, useRef } from 'react'

// Ochiq holatdagi panel uchun "tashqariga bosish" va "Escape" bilan yopilish.
// Qaytgan ref yopilish hududini belgilaydigan elementga biriktiriladi —
// shu element ichidagi bosishlar yopmaydi.
//
// Diqqat: panelni ochib-yopadigan tugma ham shu ref ichida bo'lishi kerak.
// Aks holda tugmaning bosilishi "tashqariga bosish" hisoblanadi — chunki
// `mousedown` `click`dan oldin ishlaydi, hook onClose ni tugmaning o'z
// onClick i ishlashidan oldin chaqirib ulguradi va tugma qayta ochib
// qo'yadi (yopib bo'lmaydi).
//
// `onClose` identifikatori o'zgarsa effekt qayta ishga tushadi —
// tinglovchilar olinib, qaytadan qo'shiladi. Bu loyihada React Compiler
// yoqilgan (vite.config.js), u komponent ichida yaratilgan funksiyalarni
// avtomatik memoizatsiya qiladi, shuning uchun qo'lda `useCallback` yozish
// shart emas. Prop orqali tashqaridan kelgan beqaror `onClose` esa har
// renderda qayta ro'yxatdan o'tkazadi — buni useDismissable.test.jsx dagi
// oxirgi test qoplaydi.
export function useDismissable(open, onClose) {
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return

    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose()
    }
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }

    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return ref
}
