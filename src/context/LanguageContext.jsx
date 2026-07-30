import { createContext, useContext, useState } from 'react'
import i18n, { STORAGE_KEY, readStoredLanguage } from '../i18n'

const LanguageContext = createContext(null)

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage LanguageProvider ichida ishlatilishi kerak')
  return ctx
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(readStoredLanguage)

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
