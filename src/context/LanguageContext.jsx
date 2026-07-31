import { createContext, useContext, useEffect, useState } from 'react'
import i18n, { STORAGE_KEY, readStoredLanguage } from '../i18n'

const LanguageContext = createContext(null)

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage LanguageProvider ichida ishlatilishi kerak')
  return ctx
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(readStoredLanguage)

  // index.html doim lang="en" bilan boshlanadi. Mount bo'lganda (saqlangan
  // yoki brauzer tili har qanday bo'lsin) va til almashtirilganda
  // <html lang> ni yangilaymiz — a11y/SEO uchun muhim, aks holda sahifa
  // ruscha/o'zbekcha/xitoycha matn bilan "en" deb e'lon qilinaveradi.
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const changeLanguage = (next) => {
    setLanguage(next)
    i18n.changeLanguage(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // localStorage yozib bo'lmasa ham til joriy sessiyada ishlaydi
    }
  }

  return (
    <LanguageContext.Provider value={{ language, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}
