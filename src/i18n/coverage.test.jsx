import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

// Ma'lumot APIdan keladigan komponentlar bundan mustasno emas — ularda ham
// hardcode ruscha matn qolmasligi kerak.
const DIRS = ['src/components', 'src/pages']

function jsxFiles(dir) {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.jsx') && !f.endsWith('.test.jsx'))
    .map((f) => join(dir, f))
}

describe('i18n qamrovi', () => {
  it('komponentlarda hardcode kirill matni qolmagan', () => {
    const offenders = []

    for (const dir of DIRS) {
      for (const file of jsxFiles(dir)) {
        const src = readFileSync(file, 'utf8')
        // JSX matn tugunlari va string literallaridagi kirill harflari
        const inJsx = [...src.matchAll(/>\s*([^<>{}]*[А-Яа-яЁё][^<>{}]*?)\s*</g)]
        const inLiterals = [...src.matchAll(/['"]([^'"]*[А-Яа-яЁё][^'"]*)['"]/g)]
        for (const m of [...inJsx, ...inLiterals]) {
          const text = m[1].trim()
          if (text.length > 2) offenders.push(`${file}: ${text.slice(0, 60)}`)
        }
      }
    }

    expect(offenders, `Tarjimaga o'tkazilmagan matnlar:\n${offenders.join('\n')}`)
      .toEqual([])
  })
})
