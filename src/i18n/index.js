import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import ru from './locales/ru'
import uz from './locales/uz'
import en from './locales/en'
import zh from './locales/zh'

export const STORAGE_KEY = 'KEBO_LANGUAGE'
export const DEFAULT_LANGUAGE = 'ru'

// Dropdown shu ro'yxatdan quriladi — tartib ham shu yerdan.
export const LANGUAGES = [
  { code: 'ru', label: 'Русский',   flag: '🇷🇺' },
  { code: 'uz', label: "O'zbekcha", flag: '🇺🇿' },
  { code: 'en', label: 'English',   flag: '🇬🇧' },
  { code: 'zh', label: '中文',      flag: '🇨🇳' },
]

export function readStoredLanguage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && LANGUAGES.some((l) => l.code === stored)) return stored
  } catch {
    // localStorage bloklangan bo'lishi mumkin (private rejim) — default bilan davom etamiz
  }
  return DEFAULT_LANGUAGE
}

i18n.use(initReactI18next).init({
  resources: {
    ru: { translation: ru },
    uz: { translation: uz },
    en: { translation: en },
    zh: { translation: zh },
  },
  lng: readStoredLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false },
})

export default i18n
