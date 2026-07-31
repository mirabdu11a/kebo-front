# Responsive Navbar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Navbarni telefon va planshetga moslash — 992px dan pastda menyu havolalari hamburger tugmasi ostiga yig'iladi.

**Architecture:** Menyu havolalari **DOM da doim qoladi**; ko'rinishini CSS media query boshqaradi (≥992px da har doim ko'rinadi, pastda faqat `--open` klassi bilan). JS hech qachon ekran enini o'lchamaydi. Ikkala dropdown (til va menyu) umumiy `useDismissable` hookidan foydalanadi.

**Tech Stack:** React 19, Vite 8, SCSS, Vitest + @testing-library/react.

**Spec:** `docs/superpowers/specs/2026-07-31-responsive-navbar-design.md`

## Global Constraints

- Ish katalogi: `/Users/umidjon/Desktop/apps/github/kebo-front`, branch **`responsive-navbar`** (Task 1 dan oldin yaratiladi). `main` ga push **avtomatik production deploy qiladi** — ishlash paytida push qilinmaydi.
- Testlarni **Node 22** da ishga tushiring: `PATH="/opt/homebrew/opt/node@22/bin:$PATH"`. Sandboxdagi standart Node 26 da native `localStorage` bor, u jsdom bilan to'qnashadi va soxta xatolar beradi.
- Boshlang'ich holat: **54 test** o'tadi, `npm run build` toza.
- Breakpointlar: **992px** va **576px** — saytdagi mavjud konvensiya (Bootstrap `lg`/`sm`).
- `.nav-links` **hech qachon DOM dan olib tashlanmaydi**. Mavjud `Navbar.test.jsx` testi `getByText('О компании')` bilan ishlaydi; havolalar shartli render qilinsa o'sha test buziladi. Ko'rinish faqat CSS bilan boshqariladi.
- `jsdom` da CSS media query **ishlamaydi**. Testlar `aria-expanded` va klass modifikatorini tekshiradi, elementning mavjudligini emas.
- Ikkala dropdown bir vaqtda ochiq bo'lmasligi kerak.
- Locale fayllarga qo'shiladigan har qanday kalit **to'rttasiga ham** qo'shiladi — `locales.test.js` parallellikni majbur qiladi. Hozir 62 kalit.
- Commit prefikslari: `refactor:`, `feat:`, `test:`.
- Har taskdan keyin `npm run build` ishlashi shart.

---

### Task 1: `useDismissable` hookini ajratish

Til dropdowni hozir o'zining `useEffect` ida tashqariga bosish va `Escape` ni boshqaradi. Hamburgerga ham aynan shu kerak. Mantiqni hookka chiqaramiz va til dropdownini unga o'tkazamiz — bu hookning to'g'ri ishlashini **mavjud testlar** isbotlaydi.

**Files:**
- Create: `src/hooks/useDismissable.js`
- Create: `src/hooks/useDismissable.test.jsx`
- Modify: `src/components/Navbar.jsx`

**Interfaces:**
- Consumes: hech narsa
- Produces: `useDismissable(open: boolean, onClose: () => void): React.RefObject` — qaytgan ref yopilish hududini belgilaydigan elementga biriktiriladi. Task 2 hamburger uchun ikkinchi nusxasini ishlatadi.

- [ ] **Step 1: Branch yaratish**

```bash
cd /Users/umidjon/Desktop/apps/github/kebo-front
git checkout -b responsive-navbar
git status --short
```

Kutilgan: toza ishchi daraxt, `responsive-navbar` branchida.

- [ ] **Step 2: Failing testni yozish**

Create `src/hooks/useDismissable.test.jsx`:

```jsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useDismissable } from './useDismissable'

function Probe({ open, onClose }) {
  const ref = useDismissable(open, onClose)
  return (
    <div>
      <div ref={ref} data-testid="inside">ichkarida</div>
      <div data-testid="outside">tashqarida</div>
    </div>
  )
}

describe('useDismissable', () => {
  it('ochiq bo\'lganda tashqariga bosilsa onClose chaqiriladi', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<Probe open onClose={onClose} />)

    await user.click(screen.getByTestId('outside'))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('ichkariga bosilsa onClose chaqirilmaydi', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<Probe open onClose={onClose} />)

    await user.click(screen.getByTestId('inside'))

    expect(onClose).not.toHaveBeenCalled()
  })

  it('Escape bosilganda onClose chaqiriladi', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<Probe open onClose={onClose} />)

    await user.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('yopiq bo\'lganda tinglovchi umuman qo\'shilmaydi', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<Probe open={false} onClose={onClose} />)

    await user.click(screen.getByTestId('outside'))
    await user.keyboard('{Escape}')

    expect(onClose).not.toHaveBeenCalled()
  })

  it('unmount da tinglovchilarni olib tashlaydi', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const { unmount } = render(<Probe open onClose={onClose} />)

    unmount()
    await user.keyboard('{Escape}')

    expect(onClose).not.toHaveBeenCalled()
  })
})
```

Oxirgi ikkita test muhim: ular hookning eng oson buziladigan qismini — tinglovchilarning hayot siklini — qoplaydi.

- [ ] **Step 3: Testni ishga tushirib, fail bo'lishini ko'rish**

```bash
PATH="/opt/homebrew/opt/node@22/bin:$PATH" npm test -- --run src/hooks/useDismissable.test.jsx
```

Kutilgan: FAIL — `Failed to resolve import "./useDismissable"`.

- [ ] **Step 4: Hookni yozish**

Create `src/hooks/useDismissable.js`:

```js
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
```

- [ ] **Step 5: `Navbar.jsx` ni hookka o'tkazish**

`Navbar.jsx` da hozirgi `useEffect` blokini (tashqariga bosish va Escape) **butunlay olib tashlang** va o'rniga hookni ishlating.

`useEffect` va `useRef` importlari endi kerak emasligini tekshiring — `useState` qoladi. `useCallback` qo'shiladi.

Komponent boshidagi holat qismi shunday bo'ladi:

```jsx
import { useCallback, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import logo from '../assets/logo.svg'
import { useLanguage } from '../context/LanguageContext'
import { LANGUAGES } from '../i18n'
import { useDismissable } from '../hooks/useDismissable'

export default function Navbar() {
  const { t } = useTranslation()
  const { language, changeLanguage } = useLanguage()
  const [langOpen, setLangOpen] = useState(false)

  const closeLang = useCallback(() => setLangOpen(false), [])
  const langRef = useDismissable(langOpen, closeLang)

  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0]

  const select = (code) => {
    changeLanguage(code)
    setLangOpen(false)
  }
  // ...
```

JSX da `ref={wrapRef}` → `ref={langRef}`, `open` → `langOpen`,
`setOpen` → `setLangOpen` ga o'zgaradi. Boshqa hech narsa o'zgarmaydi —
markup aynan hozirgidek qoladi.

- [ ] **Step 6: Testlarni ishga tushirish**

```bash
PATH="/opt/homebrew/opt/node@22/bin:$PATH" npm test -- --run
```

Kutilgan: **59 test** (54 mavjud + 5 yangi). Mavjud `Navbar.test.jsx` ning
oltitasi ham o'zgarishsiz o'tishi kerak — ular hookning to'g'ri
ulanganini isbotlaydi.

Agar ular yiqilsa, refaktoring xulqni o'zgartirgan — hookni tuzating,
testni emas.

- [ ] **Step 7: Build**

```bash
PATH="/opt/homebrew/opt/node@22/bin:$PATH" npm run build
```

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "refactor: useDismissable hookini ajratish

Til dropdownining tashqariga-bosish va Escape mantiqi hookka chiqarildi.
Mavjud Navbar testlari o'zgarishsiz o'tadi — ular refaktoring xulqni
o'zgartirmaganini isbotlaydi. Hamburger menyusi shu hookdan foydalanadi."
```

---

### Task 2: Hamburger tugmasi va menyu holati

Markup, holat va tarjima kaliti. CSS keyingi taskda — bu task xulqni qo'shadi, ko'rinishni emas.

**Files:**
- Modify: `src/components/Navbar.jsx`
- Modify: `src/components/Navbar.test.jsx`
- Modify: `src/i18n/locales/ru.js`, `uz.js`, `en.js`, `zh.js`

**Interfaces:**
- Consumes: Task 1 dan `useDismissable(open, onClose)`
- Produces: `.nav-links--open` klassi va `#nav-menu` id si — Task 3 dagi CSS shularga tayanadi

- [ ] **Step 1: Locale kalitini qo'shish**

To'rt faylga ham qo'shing, `nav*` kalitlari yonida (62 → 63):

```
ru.js:  navMenuToggle: 'Меню',
uz.js:  navMenuToggle: 'Menyu',
en.js:  navMenuToggle: 'Menu',
zh.js:  navMenuToggle: '菜单',
```

`locales.test.js` to'rttasida ham borligini tekshiradi — bittasini unutsangiz darhol yiqiladi.

- [ ] **Step 2: Failing testlarni yozish**

`src/components/Navbar.test.jsx` oxiriga yangi `describe` bloki qo'shing.
Fayl boshidagi importlar va `renderNavbar()` yordamchisi o'zgarmaydi:

```jsx
describe('Navbar hamburger menyusi', () => {
  it('boshlanishida menyu yopiq', () => {
    renderNavbar()
    const toggle = screen.getByRole('button', { name: 'Меню' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByTestId('nav-menu')).not.toHaveClass('nav-links--open')
  })

  it('bosilganda ochiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: 'Меню' }))

    expect(screen.getByRole('button', { name: 'Меню' }))
      .toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByTestId('nav-menu')).toHaveClass('nav-links--open')
  })

  it('havola bosilganda yopiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: 'Меню' }))
    await user.click(screen.getByText('Каталог'))

    expect(screen.getByTestId('nav-menu')).not.toHaveClass('nav-links--open')
  })

  it('Escape bosilganda yopiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: 'Меню' }))
    await user.keyboard('{Escape}')

    expect(screen.getByTestId('nav-menu')).not.toHaveClass('nav-links--open')
  })

  it('til dropdowni ochilganda menyu yopiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: 'Меню' }))
    expect(screen.getByTestId('nav-menu')).toHaveClass('nav-links--open')

    await user.click(screen.getByRole('button', { name: /Русский/i }))

    expect(screen.getByTestId('nav-menu')).not.toHaveClass('nav-links--open')
  })

  it('menyu ochilganda til dropdowni yopiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: /Русский/i }))
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Меню' }))

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('menyu havolalari yopiq holatda ham DOM da qoladi', () => {
    renderNavbar()
    // Ko'rinishni CSS boshqaradi; havolalar hech qachon DOM dan chiqmaydi,
    // aks holda ≥992px da ular yo'qolib qolardi.
    expect(screen.getByText('О компании')).toBeInTheDocument()
    expect(screen.getByText('Каталог')).toBeInTheDocument()
  })
})
```

Oxirgi test qoidani mahkamlaydi: kimdir keyinchalik havolalarni shartli
render qilishga o'tsa, u darhol yiqiladi.

- [ ] **Step 3: Testlarni ishga tushirib, fail bo'lishini ko'rish**

```bash
PATH="/opt/homebrew/opt/node@22/bin:$PATH" npm test -- --run src/components/Navbar.test.jsx
```

Kutilgan: FAIL — `Меню` nomli tugma topilmaydi.

- [ ] **Step 4: `Navbar.jsx` ga hamburger qo'shish**

Holat qismiga qo'shing (Task 1 dagi til holatining yoniga):

```jsx
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const menuRef = useDismissable(menuOpen, closeMenu)
```

Ikkala dropdown bir vaqtda ochilmasligi uchun ochish funksiyalari
bir-birini yopadi:

```jsx
  const toggleLang = () => {
    setLangOpen((v) => !v)
    setMenuOpen(false)
  }

  const toggleMenu = () => {
    setMenuOpen((v) => !v)
    setLangOpen(false)
  }
```

Til tugmasidagi `onClick={() => setLangOpen((v) => !v)}` ni
`onClick={toggleLang}` ga almashtiring.

`.nav-links` markupini shunday qiling — `ref`, `id`, `data-testid` va
shartli klass qo'shiladi, havolalar **doim** render qilinadi:

```jsx
          <ul
            id="nav-menu"
            data-testid="nav-menu"
            ref={menuRef}
            className={'nav-links' + (menuOpen ? ' nav-links--open' : '')}
          >
            <li><NavLink to='/' onClick={closeMenu}>{t('navHome')}</NavLink></li>
            <li><NavLink to='/about' onClick={closeMenu}>{t('navAbout')}</NavLink></li>
            <li><NavLink to='/products' onClick={closeMenu}>{t('navCatalog')}</NavLink></li>
            <li><NavLink to='/contact' onClick={closeMenu}>{t('navContacts')}</NavLink></li>
          </ul>
```

Hamburger tugmasini `.nav-contacts` ichiga, telefon havolasidan **keyin**
qo'shing:

```jsx
            <button
              type="button"
              className='nav-toggle'
              aria-label={t('navMenuToggle')}
              aria-expanded={menuOpen}
              aria-controls="nav-menu"
              onClick={toggleMenu}
            >
              <span className='nav-toggle__bar' />
              <span className='nav-toggle__bar' />
              <span className='nav-toggle__bar' />
            </button>
```

Uchta `<span>` — CSS bilan chiziladigan uchta chiziq. SVG emas, chunki
ular ochiq holatda ✕ ga aylanadi (Task 3).

- [ ] **Step 5: Testlarni ishga tushirish**

```bash
PATH="/opt/homebrew/opt/node@22/bin:$PATH" npm test -- --run
```

Kutilgan: **66 test** (59 + 7 yangi).

Diqqat: `menuRef` `<ul>` ga biriktirilgan, hamburger tugmasi esa uning
tashqarisida. Ya'ni tugmani bosish "tashqariga bosish" hisoblanadi va
`onClose` ni chaqiradi — keyin `toggleMenu` yana ochadi. Agar
"bosilganda ochiladi" testi yiqilsa, sabab shu: `mousedown` `click` dan
oldin ishlaydi. Yechim — `menuRef` ni `<ul>` va tugmani **ikkalasini
o'rab turgan** elementga biriktirish, yoki tugmani ref ichiga kiritish.
Qaysi yechim markupga mos kelsa, shuni tanlang va hisobotda ayting.

- [ ] **Step 6: Build va commit**

```bash
PATH="/opt/homebrew/opt/node@22/bin:$PATH" npm run build
git add -A
git commit -m "feat: navbarga hamburger menyu holati

Menyu havolalari DOM da doim qoladi — ko'rinishni CSS boshqaradi.
Ikkala dropdown bir vaqtda ochilmaydi. navMenuToggle kaliti 4 tilda."
```

---

### Task 3: Responsive CSS va brauzerda tekshirish

Bu task ko'rinishni qo'shadi. Testlar bilan qoplab bo'lmaydi — `jsdom` media query ni bajarmaydi — shuning uchun tekshiruv brauzerda.

**Files:**
- Modify: `src/App.scss`

**Interfaces:**
- Consumes: Task 2 dan `.nav-links--open`, `.nav-toggle`, `.nav-toggle__bar`
- Produces: yo'q (oxirgi task)

- [ ] **Step 1: Hamburger tugmasi uslublari**

`.Navbar` bloki ichiga, `.nav-contacts` dan keyin qo'shing:

```scss
    .nav-toggle{
      display: none;           // ≥992px da ko'rinmaydi
      flex-direction: column;
      justify-content: center;
      gap: 5px;
      width: 44px;             // barmoq uchun minimal nishon
      height: 44px;
      padding: 10px;
      background: transparent;
      border: 1px solid var(--brd-color, #143D60);
      border-radius: 12px;
      cursor: pointer;

      &__bar{
        display: block;
        width: 100%;
        height: 2px;
        background: var(--brd-color, #143D60);
        border-radius: 2px;
        transition: transform .2s ease, opacity .2s ease;
      }
    }
```

44×44px — barmoq bilan bosish uchun tavsiya etilgan minimal o'lcham.

- [ ] **Step 2: Ochiq holatda ✕ ga aylantirish**

`.nav-toggle` ichiga qo'shing:

```scss
      &[aria-expanded="true"]{
        .nav-toggle__bar:nth-child(1){ transform: translateY(7px) rotate(45deg); }
        .nav-toggle__bar:nth-child(2){ opacity: 0; }
        .nav-toggle__bar:nth-child(3){ transform: translateY(-7px) rotate(-45deg); }
      }
```

Holat `aria-expanded` dan o'qiladi — alohida klass kerak emas va
markup bilan kirish imkoniyati atributi doim mos bo'ladi.

- [ ] **Step 3: 992px breakpointi**

`.Navbar` blokidan **keyin**, uning tashqarisida qo'shing:

```scss
@media (max-width: 992px) {
  .Navbar{
    .nav-body{
      // Havolalar navbardan pastga tushadi — qator faqat logo,
      // til, telefon va hamburgerdan iborat qoladi
      position: relative;

      .nav-toggle{ display: flex; }

      .nav-links{
        display: none;
        position: absolute;
        top: calc(100% + 16px);
        left: 0;
        right: 0;
        z-index: 40;
        flex-direction: column;
        align-items: stretch;
        gap: 0;
        padding: 8px;
        background: #fff;
        border-radius: 12px;
        box-shadow: 0 8px 24px rgba(20, 61, 96, .18);

        &--open{ display: flex; }

        li{ width: 100%; }

        a{
          display: block;
          padding: 12px 16px;
          text-align: left;
          border-radius: 8px;

          &:hover{ background: #f4f5f7; }
        }
      }
    }
  }
}
```

`display: none` → `--open` da `flex`. ≥992px da bu blok umuman
qo'llanmaydi, shuning uchun havolalar har doim ko'rinadi va
`--open` klassi hech narsa qilmaydi.

- [ ] **Step 4: 576px breakpointi**

```scss
@media (max-width: 576px) {
  .Navbar .nav-body .nav-contacts{
    gap: 8px;

    .language{
      padding: 10px;
      gap: 8px;

      .language__label{ display: none; }   // faqat bayroq qoladi
    }

    .phone-number{
      padding: 10px;
      font-size: 0;                        // matnni yashiradi

      svg{ font-size: initial; }           // ikonka qoladi
    }
  }
}
```

`font-size: 0` matn tugunlarini yashiradi, `<svg>` esa o'z o'lchamiga
ega bo'lgani uchun ko'rinaveradi. `tel:` havolasi ishlashda davom etadi.

Til yorlig'i ham yashiriladi — 576px da bayroq yetarli, va bu
dropdown ochilganda to'liq nomlarni baribir ko'rsatadi.

- [ ] **Step 5: Testlar hali o'tishini tekshirish**

```bash
PATH="/opt/homebrew/opt/node@22/bin:$PATH" npm test -- --run
PATH="/opt/homebrew/opt/node@22/bin:$PATH" npm run build
```

Kutilgan: 66 test, build toza. CSS testlarga ta'sir qilmasligi kerak —
agar qilsa, biror test ko'rinishga tayanib qolgan, buni hisobotda ayting.

- [ ] **Step 6: Brauzerda tekshirish**

```bash
PATH="/opt/homebrew/opt/node@22/bin:$PATH" npm run dev
```

Diqqat: bu muhitda `resize_window` **haqiqatan enini o'zgartirmaydi**
(oldingi ishlarda ikki marta tasdiqlangan). Ensiz enlarni tekshirish
uchun sahifaga bir xil manbali `<iframe>` joylashtiring va uning enini
belgilang — oldingi tasklarda shu usul ishlatilgan va haqiqiy natija
bergan.

Har eni uchun tasdiqlang:

**1200px**
- hamburger ko'rinmaydi
- to'rtta havola bir qatorda, qisqarmaydi
- til va telefon hozirgidek

**768px**
- hamburger ko'rinadi
- havolalar qatorda yo'q
- ☰ bosilganda panel ochiladi, to'rtta havola to'liq ko'rinadi
- havola bosilganda panel yopiladi va sahifa o'zgaradi
- tashqariga bosilganda va `Escape` da yopiladi
- ochiq holatda ☰ ✕ ga aylanadi

**375px**
- telefon raqami matni yo'q, ikonka bor
- til yorlig'i yo'q, bayroq bor
- ☰ ishlaydi, panel havolalari qisqarmaydi
- gorizontal scroll yo'q

**To'rt tilda ham**, ayniqsa **o'zbekchada** — eng uzun matnlar shunda
(`Kompaniya haqida`, `Bosh sahifa`).

**Ikkala dropdown**: til ochiq bo'lganda ☰ bosilsa til yopiladi va
aksincha.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: navbar responsive CSS

992px dan pastda havolalar hamburger paneliga tushadi, 576px dan pastda
telefon raqami va til yorlig'i matni yashiriladi. Hamburger holati
aria-expanded dan o'qiladi."
```

---

## Yakuniy holat

- 66 test (54 boshlang'ich + 5 hook + 7 hamburger)
- Navbar 375px, 768px va 1200px da to'g'ri ishlaydi, to'rt tilda ham
- `useDismissable` ikkala dropdown tomonidan ishlatiladi
- Menyu havolalari DOM da doim — testlar bu qoidani mahkamlaydi

## Keyingi qadamlar (bu rejaga kirmaydi)

- Til almashtirgichni `LanguageSwitcher.jsx` ga to'liq ajratish — yakuniy
  branch reviewida kechiktirilgan topilma
- Boshqa komponentlarning responsive holatini tekshirish — bu ish faqat
  navbarga tegdi
