import { useEffect, useRef } from 'react'

// Ochiq holatdagi panel uchun "tashqariga bosish" va "Escape" bilan yopilish.
// Qaytgan ref yopilish hududini belgilaydigan elementga biriktiriladi —
// shu element ichidagi bosishlar yopmaydi.
//
// `onClose` barqaror bo'lishi kerak (useCallback), aks holda effekt har
// renderda qayta ishga tushadi va tinglovchilar keraksiz qo'shilib-olinadi.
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
