import { describe, it, expect } from 'vitest'
import { pickLocale } from './locale'

const CATEGORY = {
  name_ru: 'Силиконы',
  name_uz: 'Silikonlar',
  name_en: 'Silicones',
  name_zh: '硅胶',
}

describe('pickLocale', () => {
  it('tanlangan tildagi qiymatni qaytaradi', () => {
    expect(pickLocale(CATEGORY, 'uz', 'name')).toBe('Silikonlar')
    expect(pickLocale(CATEGORY, 'zh', 'name')).toBe('硅胶')
  })

  it('tanlangan til bo\'sh bo\'lsa ru ga tushadi', () => {
    const partial = { name_ru: 'Силиконы', name_uz: '', name_en: '', name_zh: '' }
    expect(pickLocale(partial, 'uz', 'name')).toBe('Силиконы')
  })

  it('ru ham bo\'sh bo\'lsa en ga tushadi', () => {
    const partial = { name_ru: '', name_uz: '', name_en: 'Silicones', name_zh: '' }
    expect(pickLocale(partial, 'uz', 'name')).toBe('Silicones')
  })

  it('hamma tarjima bo\'sh bo\'lsa tarjimasiz maydonga tushadi', () => {
    const bare = { name: 'Silicones', name_ru: '', name_uz: '', name_en: '', name_zh: '' }
    expect(pickLocale(bare, 'uz', 'name')).toBe('Silicones')
  })

  it('hech narsa topilmasa bo\'sh satr qaytaradi', () => {
    expect(pickLocale({ name_ru: '' }, 'uz', 'name')).toBe('')
  })

  it('obyekt null bo\'lsa yiqilmaydi', () => {
    expect(pickLocale(null, 'uz', 'name')).toBe('')
    expect(pickLocale(undefined, 'ru', 'name')).toBe('')
  })

  it('boshqa maydon nomlari bilan ham ishlaydi', () => {
    const p = { tizer_ru: 'Кратко', tizer_uz: 'Qisqacha' }
    expect(pickLocale(p, 'uz', 'tizer')).toBe('Qisqacha')
    expect(pickLocale(p, 'en', 'tizer')).toBe('Кратко')
  })

  it('ikkala fallback ham mavjud bo\'lsa ru en dan ustun turadi', () => {
    const both = { name_ru: 'Силиконы', name_en: 'Silicones' }
    expect(pickLocale(both, 'uz', 'name')).toBe('Силиконы')
  })
})
