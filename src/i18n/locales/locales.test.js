import { describe, it, expect } from 'vitest'
import ru from './ru'
import uz from './uz'
import en from './en'
import zh from './zh'

const LOCALES = { ru, uz, en, zh }

describe('locale fayllari', () => {
  it('to\'rttasi ham bir xil kalitlar to\'plamiga ega', () => {
    const ruKeys = Object.keys(ru).sort()
    for (const [code, dict] of Object.entries(LOCALES)) {
      expect(Object.keys(dict).sort(), `${code} kalitlari ru dan farq qiladi`).toEqual(ruKeys)
    }
  })

  it('hech bir qiymat bo\'sh emas', () => {
    for (const [code, dict] of Object.entries(LOCALES)) {
      for (const [key, value] of Object.entries(dict)) {
        expect(value, `${code}.${key} bo'sh`).toBeTruthy()
      }
    }
  })
})
