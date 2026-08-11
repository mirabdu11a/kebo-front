# Mahsulot detali va kategoriya havolalari — implementatsiya rejasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `ProductDetail.jsx` ni `GET /api/product/<id>/` ga ulash va kategoriya kartalarini filtrlangan katalogga havola qilish.

**Architecture:** Mavjud `useApi` + `src/api/endpoints.js` qatlami saqlanadi — yangi `fetchProduct(id)` qo'shiladi, xolos. Katalog filtri lokal `useState` dan `useSearchParams` ga ko'chiriladi, shunda `/products?category=<id>` ulashsa bo'ladigan havolaga aylanadi. Detal sahifasi `/products/:id` yo'lida, galereyasi alohida `ProductGallery` komponentida.

**Tech Stack:** React 19, react-router-dom 7, i18next, Vitest 4 + Testing Library, Sass.

**Spetsifikatsiya:** `docs/superpowers/specs/2026-08-10-product-detail-api-design.md`

## Global Constraints

- **Hech qanday qattiq yozilgan kirill matni** `src/components` yoki `src/pages` ichida bo'lmasligi kerak — `src/i18n/coverage.test.jsx` buni majburlaydi. Barcha matn `t('kalit')` orqali.
- **To'rtala locale fayli** (`ru`, `uz`, `en`, `zh`) bir xil kalitlar to'plamiga ega bo'lishi va **bo'sh qiymatga ega bo'lmasligi** kerak — `src/i18n/locales/locales.test.js` buni majburlaydi. Yangi kalit qo'shilsa, to'rttasiga ham bir commitda qo'shiladi.
- **APIdan kelgan matn** doim `pickLocale(obj, language, 'maydon')` orqali o'qiladi (`src/utils/locale.js`) — u `lang → ru → en` tartibida fallback qiladi.
- **Rasm yo'llari** doim `mediaUrl(path)` orqali (`src/api/client.js`) — u absolyut URL ni o'zgartirmaydi, nisbiy yo'lga `BASE_URL` qo'shadi, `null`/`''` uchun `''` qaytaradi.
- **Kod izohlari o'zbekchada** — repo shu konvensiyaga amal qiladi. Izoh *nima* qilinayotganini emas, *nega* shunday qilinganini tushuntiradi.
- Testlar **o'zbekcha nom** bilan yoziladi (`it('... ko\'rsatadi', ...)`), mavjud fayllardagidek.
- Har bir taskdan keyin `npm run lint` toza bo'lishi kerak.

## Fayllar xaritasi

| Fayl | Mas'uliyati | Task |
|---|---|---|
| `src/test/setup.js` | Test muhiti — Node 26 uchun `Storage` polifili | 1 |
| `src/api/client.js` | HTTP qatlami — xatoga `status` ilinadi | 2 |
| `src/api/endpoints.js` | Endpoint funksiyalari — `fetchProduct` | 3 |
| `src/i18n/locales/*.js` | 3 ta yangi kalit × 4 til | 4 |
| `src/pages/ProductDetail.jsx` | Detal sahifasi — ma'lumot va holatlar | 5 |
| `src/components/ProductGallery.jsx` | Rasm galereyasi — asosiy rasm + tasma | 6 |
| `src/components/CatalogSection.jsx` | Katalog — URL filtri va karta havolalari | 7, 8 |
| `src/components/HomeProductsSection.jsx` | Bosh sahifa kartalari — havola | 7 |
| `src/components/Category.jsx` | Kategoriya kartalari — havola | 9 |
| `src/App.jsx` | Marshrutlar | 5 |
| `src/App.scss` | Galereya va havola stillari | 6, 7 |

## Boshlang'ich holat

`npm test` **hozir 39 ta yiqilish beradi** — bu normal, Task 1 ularning 38 tasini tuzatadi, qolgan 1 tasi (coverage testi) Task 5 da tuzatiladi. Ish boshlashdan oldin shuni bilib turing, aks holda o'zingizni buzgan deb o'ylaysiz.

---

### Task 1: Test muhitini tuzatish

Node 26 `globalThis` ga `localStorage`/`sessionStorage` qo'shadi (`--localstorage-file` berilmasa — `undefined`). Vitest 4 ning `populateGlobal` funksiyasi jsdom window kalitini `globalThis` da allaqachon mavjud bo'lsa o'tkazib yuboradi, agar u qattiq yozilgan ro'yxatda bo'lmasa (`node_modules/vitest/dist/chunks/index.DC7d2Pf8.js:245`). `localStorage` o'sha ro'yxatda yo'q → jsdom ning haqiqiy `Storage` i testlarga umuman yetib bormaydi.

**Files:**
- Modify: `src/test/setup.js`

**Interfaces:**
- Consumes: hech narsa
- Produces: testlarda ishlaydigan global `localStorage` / `sessionStorage`. Keyingi barcha tasklar shunga tayanadi — `LanguageProvider` mount bo'lishida `readStoredLanguage()` ni chaqiradi, u esa `localStorage.getItem` ga kiradi.

- [ ] **Step 1: Boshlang'ich holatni tasdiqlash**

Run: `npm test 2>&1 | grep -E "Test Files|Tests "`
Expected: `Test Files  5 failed | 5 passed (10)` va `Tests  39 failed | 31 passed (70)`

- [ ] **Step 2: Polifilni yozish**

`src/test/setup.js` ni to'liq shu bilan almashtiring:

```js
import '@testing-library/jest-dom/vitest'

// Node 26 `globalThis` ga `localStorage` va `sessionStorage` qo'shdi, lekin
// `--localstorage-file` bayrog'i berilmasa ular `undefined` qaytaradi.
// Vitest 4 ning populateGlobal funksiyasi jsdom oynasidagi kalitni
// `globalThis` da allaqachon mavjud bo'lsa NUSXALAMAYDI (o'zining qattiq
// yozilgan KEYS ro'yxatida bo'lmasa) — `localStorage` esa o'sha ro'yxatda
// yo'q. Natijada jsdom ning haqiqiy Storage'i testlarga yetib bormaydi va
// `localStorage.clear()` "Cannot read properties of undefined" bilan yiqiladi.
//
// Shart tekshiruvi ataylab: Node yoki Vitest bu nomuvofiqlikni tuzatgan
// versiyada polifil o'zini o'chiradi va haqiqiy implementatsiya ishlaydi.
class MemoryStorage {
  #data = new Map()

  get length() {
    return this.#data.size
  }

  key(index) {
    return [...this.#data.keys()][index] ?? null
  }

  getItem(key) {
    const k = String(key)
    return this.#data.has(k) ? this.#data.get(k) : null
  }

  setItem(key, value) {
    this.#data.set(String(key), String(value))
  }

  removeItem(key) {
    this.#data.delete(String(key))
  }

  clear() {
    this.#data.clear()
  }
}

for (const key of ['localStorage', 'sessionStorage']) {
  if (!globalThis[key]) {
    Object.defineProperty(globalThis, key, {
      value: new MemoryStorage(),
      configurable: true,
      writable: true,
    })
  }
}
```

- [ ] **Step 3: Testlarni ishga tushirish**

Run: `npm test 2>&1 | grep -E "Test Files|Tests |FAIL"`
Expected: `Tests  1 failed | 69 passed (70)`, va yagona yiqilish — `src/i18n/coverage.test.jsx`. Bu kutilgan: `ProductDetail.jsx` da hali qattiq yozilgan ruscha matn bor, u Task 5 da yo'qoladi.

- [ ] **Step 4: Lint**

Run: `npm run lint`
Expected: xatosiz

- [ ] **Step 5: Commit**

```bash
git add src/test/setup.js
git commit -m "fix(test): Node 26 uchun Storage polifili qo'shish

Node 26 globalThis ga localStorage qo'shadi, Vitest 4 esa globalThis da
mavjud kalitni jsdom dan nusxalamaydi. Natijada 38 ta test yiqilardi."
```

---

### Task 2: `request` xatosiga `status` ilish

Detal sahifasi 404 ("bunday mahsulot yo'q") bilan 500 ("server yiqildi") ni farqlashi kerak. Hozir `request` faqat matnli `Error` tashlaydi.

**Files:**
- Modify: `src/api/client.js:11-17`
- Test: `src/api/client.test.js`

**Interfaces:**
- Consumes: hech narsa
- Produces: `request(url)` va `apiGet(path)` endi `ok` bo'lmagan javobda `error.status === <HTTP status kodi>` bo'lgan `Error` tashlaydi. Task 5 shu maydonni o'qiydi.

- [ ] **Step 1: Yiqiladigan testni yozish**

`src/api/client.test.js` dagi `describe('apiGet', ...)` bloki ichiga, mavjud `'javob ok bo\'lmasa xato tashlaydi va statusni xabarga qo\'shadi'` testidan keyin qo'shing:

```js
  it('xato obyektiga status maydonini ilinadi', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false, status: 404, json: async () => ({}),
    }))

    // Detal sahifasi 404 ni "topilmadi" deb, qolganini "xato" deb
    // ko'rsatadi — shuning uchun status matnda emas, maydonda kerak.
    await expect(apiGet('/api/product/999/')).rejects.toMatchObject({ status: 404 })
  })
```

- [ ] **Step 2: Test yiqilishini tekshirish**

Run: `npx vitest run src/api/client.test.js`
Expected: FAIL — `status` maydoni `undefined`

- [ ] **Step 3: Implementatsiya**

`src/api/client.js` da `request` funksiyasini almashtiring:

```js
export async function request(url) {
  const res = await fetch(url)
  if (!res.ok) {
    // Status xato obyektiga ilinadi, chunki chaqiruvchi (detal sahifasi)
    // 404 ni 500 dan farqlashi kerak. Xabar matnini parse qilish mo'rt
    // bo'lardi. Mavjud chaqiruvchilar bu maydonni o'qimaydi — ular uchun
    // hech narsa o'zgarmaydi.
    const error = new Error(`API ${url} so'rovi ${res.status} bilan tugadi`)
    error.status = res.status
    throw error
  }
  return res.json()
}
```

- [ ] **Step 4: Testlarni tekshirish**

Run: `npx vitest run src/api/client.test.js`
Expected: PASS (hammasi)

- [ ] **Step 5: Commit**

```bash
git add src/api/client.js src/api/client.test.js
git commit -m "feat(api): request xatosiga HTTP status maydonini qo'shish"
```

---

### Task 3: `fetchProduct` endpointi

**Files:**
- Modify: `src/api/endpoints.js`
- Test: `src/api/endpoints.test.js` (yangi fayl)

**Interfaces:**
- Consumes: `apiGet` (`src/api/client.js`)
- Produces: `fetchProduct(id)` → `Promise<Product>`. `GET {BASE_URL}/api/product/{id}/` ga so'rov yuboradi. Javob shakli:
  ```
  { id, category, code,
    name_ru, name_uz, name_en, name_zh,
    tizer_ru, tizer_uz, tizer_en, tizer_zh,
    description_ru, description_uz, description_en, description_zh,
    image, order,
    images: [{ id, image, order }] }
  ```
  Task 5 shu funksiyani chaqiradi.

- [ ] **Step 1: Yiqiladigan testni yozish**

`src/api/endpoints.test.js` yarating:

```js
import { describe, it, expect, vi, afterEach } from 'vitest'
import { fetchProduct } from './endpoints'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('fetchProduct', () => {
  it('id bilan detal endpointiga so\'rov yuboradi', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true, status: 200, json: async () => ({ id: 7, code: 'КВ-24' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const data = await fetchProduct(7)

    // Oxiridagi slash muhim — DRF router APPEND_SLASH bilan ishlaydi,
    // slashsiz so'rov 301 redirect oladi.
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.kebo-group.uz/api/product/7/')
    expect(data).toEqual({ id: 7, code: 'КВ-24' })
  })
})
```

- [ ] **Step 2: Test yiqilishini tekshirish**

Run: `npx vitest run src/api/endpoints.test.js`
Expected: FAIL — `fetchProduct is not a function`

- [ ] **Step 3: Implementatsiya**

`src/api/endpoints.js` da `fetchProducts` funksiyasidan keyin qo'shing:

```js
// Ro'yxat endpointi ProductList serializerini qaytaradi (description va
// galereyasiz), detal endpointi esa to'liq Product serializerini —
// description_* va images[] bilan. Shuning uchun detal sahifasi ro'yxatdan
// kelgan obyekt bilan kifoyalana olmaydi, alohida so'rov shart.
export const fetchProduct = (id) => apiGet(`/api/product/${id}/`)
```

- [ ] **Step 4: Testni tekshirish**

Run: `npx vitest run src/api/endpoints.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/api/endpoints.js src/api/endpoints.test.js
git commit -m "feat(api): fetchProduct endpointini qo'shish"
```

---

### Task 4: i18n kalitlari

**Files:**
- Modify: `src/i18n/locales/ru.js`, `uz.js`, `en.js`, `zh.js`

**Interfaces:**
- Consumes: hech narsa
- Produces: `detailTitle`, `detailModel`, `detailNotFound` kalitlari. Task 5 ularni `t()` orqali o'qiydi.

- [ ] **Step 1: To'rtala faylga kalit qo'shish**

Har bir faylda `catalogEmpty` kalitidan keyin, `// AdviceSection` izohidan oldin qo'shing.

`src/i18n/locales/ru.js`:

```js
  detailTitle: 'О товаре',
  detailModel: 'МОДЕЛЬ:',
  detailNotFound: 'Товар не найден.',
```

`src/i18n/locales/uz.js`:

```js
  detailTitle: 'Mahsulot haqida',
  detailModel: 'MODEL:',
  detailNotFound: 'Mahsulot topilmadi.',
```

`src/i18n/locales/en.js`:

```js
  detailTitle: 'About the product',
  detailModel: 'MODEL:',
  detailNotFound: 'Product not found.',
```

`src/i18n/locales/zh.js`:

```js
  detailTitle: '产品详情',
  detailModel: '型号：',
  detailNotFound: '未找到该产品。',
```

- [ ] **Step 2: Kalit parlikini tekshirish**

Run: `npx vitest run src/i18n/locales/locales.test.js`
Expected: PASS — to'rtala fayl bir xil kalitlarga ega va bo'sh qiymat yo'q. Agar FAIL bo'lsa, bitta faylni unutgansiz.

- [ ] **Step 3: Commit**

```bash
git add src/i18n/locales/
git commit -m "feat(i18n): detal sahifasi kalitlarini qo'shish"
```

---

### Task 5: `ProductDetail` sahifasi — ma'lumot va holatlar

Bu taskda galereya YO'Q — bitta muqova rasmi chiziladi. Galereya Task 6 da qo'shiladi. Sabab: ikkalasini bitta taskda qilish testni ham, reviewni ham og'irlashtiradi, oraliq holat esa o'zi ishlaydigan sahifa.

**Files:**
- Rewrite: `src/pages/ProductDetail.jsx`
- Create: `src/pages/ProductDetail.test.jsx`
- Modify: `src/App.jsx:27`

**Interfaces:**
- Consumes: `fetchProduct(id)` (Task 3), `error.status` (Task 2), `detailTitle`/`detailModel`/`detailNotFound` (Task 4), `useApi` (`src/hooks/useApi.js`), `pickLocale` (`src/utils/locale.js`), `mediaUrl` va `CategoryImage`
- Produces: `/products/:id` marshruti. Task 7 mahsulot kartalarini shu manzilga havola qiladi.

- [ ] **Step 1: Yiqiladigan testlarni yozish**

`src/pages/ProductDetail.test.jsx` yarating:

```jsx
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { LanguageProvider } from '../context/LanguageContext'
import ProductDetail from './ProductDetail'
import * as endpoints from '../api/endpoints'

const PRODUCT = {
  id: 7, category: 1, code: 'КВ-24',
  name_ru: 'Клей', name_uz: 'Yelim', name_en: 'Adhesive', name_zh: '胶水',
  tizer_ru: 'ПРОФЕССИОНАЛЬНЫЙ', tizer_uz: 'PROFESSIONAL', tizer_en: 'PROFESSIONAL', tizer_zh: '专业级',
  description_ru: 'Двухкомпонентный клейкий набор.', description_uz: '', description_en: '', description_zh: '',
  image: null, order: 1, images: [],
}

// Sahifa useParams orqali id oladi, shuning uchun test ham haqiqiy
// marshrut ichida render qilinadi — MemoryRouter'ga faqat o'rash yetarli
// emas, `:id` segmenti mos kelishi kerak.
const renderDetail = (id = '7') =>
  render(
    <MemoryRouter initialEntries={[`/products/${id}`]}>
      <LanguageProvider>
        <Routes>
          <Route path="/products/:id" element={<ProductDetail />} />
        </Routes>
      </LanguageProvider>
    </MemoryRouter>
  )

beforeEach(() => { localStorage.clear(); vi.restoreAllMocks() })

describe('ProductDetail', () => {
  it('yuklanayotganda skeleton ko\'rsatadi', () => {
    vi.spyOn(endpoints, 'fetchProduct').mockReturnValue(new Promise(() => {}))
    renderDetail()
    expect(screen.getByTestId('detail-skeleton')).toBeInTheDocument()
  })

  it('URL dagi id bilan so\'rov yuboradi', async () => {
    const spy = vi.spyOn(endpoints, 'fetchProduct').mockResolvedValue(PRODUCT)
    renderDetail('7')
    await waitFor(() => expect(spy).toHaveBeenCalledWith('7'))
  })

  it('kod, nom, tizer va tavsifni ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchProduct').mockResolvedValue(PRODUCT)
    renderDetail()

    await waitFor(() => expect(screen.getByText('Клей')).toBeInTheDocument())
    expect(screen.getByText('КВ-24')).toBeInTheDocument()
    expect(screen.getByText('ПРОФЕССИОНАЛЬНЫЙ')).toBeInTheDocument()
    expect(screen.getByText('Двухкомпонентный клейкий набор.')).toBeInTheDocument()
  })

  it('tarjima bo\'sh bo\'lsa ruschaga tushadi', async () => {
    localStorage.setItem('KEBO_LANGUAGE', 'uz')
    vi.spyOn(endpoints, 'fetchProduct').mockResolvedValue(PRODUCT)
    renderDetail()

    // name_uz bor — o'zbekcha chiqadi
    await waitFor(() => expect(screen.getByText('Yelim')).toBeInTheDocument())
    // description_uz bo'sh — ruschaga tushadi
    expect(screen.getByText('Двухкомпонентный клейкий набор.')).toBeInTheDocument()
  })

  it('tizer bo\'sh bo\'lsa nishonni umuman chizmaydi', async () => {
    vi.spyOn(endpoints, 'fetchProduct').mockResolvedValue({
      ...PRODUCT,
      tizer_ru: '', tizer_uz: '', tizer_en: '', tizer_zh: '',
    })
    const { container } = renderDetail()

    await waitFor(() => expect(screen.getByText('Клей')).toBeInTheDocument())
    // Bo'sh nishon ko'k to'rtburchak bo'lib chiqib qolmasligi kerak
    expect(container.querySelector('.professional')).toBeNull()
  })

  it('404 da "topilmadi" xabarini ko\'rsatadi', async () => {
    const notFound = new Error('404')
    notFound.status = 404
    vi.spyOn(endpoints, 'fetchProduct').mockRejectedValue(notFound)
    renderDetail('999')

    await waitFor(() => expect(screen.getByText('Товар не найден.')).toBeInTheDocument())
  })

  it('boshqa xatoda umumiy xato xabarini ko\'rsatadi', async () => {
    const boom = new Error('500')
    boom.status = 500
    vi.spyOn(endpoints, 'fetchProduct').mockRejectedValue(boom)
    renderDetail()

    await waitFor(() =>
      expect(screen.getByText(/Не удалось загрузить/)).toBeInTheDocument())
  })

  it('rasm bo\'lmasa img emas, plashka ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchProduct').mockResolvedValue(PRODUCT)
    renderDetail()

    await waitFor(() => expect(screen.getByText('Клей')).toBeInTheDocument())
    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByTestId('detail-placeholder-7')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Testlar yiqilishini tekshirish**

Run: `npx vitest run src/pages/ProductDetail.test.jsx`
Expected: FAIL — hozirgi `ProductDetail` statik, `fetchProduct` ni chaqirmaydi

- [ ] **Step 3: Sahifani qayta yozish**

`src/pages/ProductDetail.jsx` ni to'liq almashtiring:

```jsx
import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useApi } from '../hooks/useApi'
import { fetchProduct } from '../api/endpoints'
import { useLanguage } from '../context/LanguageContext'
import { pickLocale } from '../utils/locale'
import { mediaUrl } from '../api/client'
import CategoryImage from '../components/CategoryImage'

// Uchala holat (loading/error/success) bir xil qobiqni ishlatadi, xuddi
// Category.jsx dagidek — qobiqqa qilingan o'zgarish uch joyga alohida
// ko'chirilmasin.
function DetailShell({ children }) {
  return (
    <div className='ProductDetail'>
      <div className="container">{children}</div>
    </div>
  )
}

export default function ProductDetail() {
  const { id } = useParams()
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { data, loading, error } = useApi(() => fetchProduct(id), [id])

  if (loading) {
    return (
      <DetailShell>
        <div className="ProductDetail__skeleton" data-testid="detail-skeleton" />
      </DetailShell>
    )
  }

  if (error) {
    // 404 — "bunday mahsulot yo'q", boshqasi — "server bilan muammo".
    // Ikkalasini bir xil ko'rsatish foydalanuvchini chalg'itardi: birinchi
    // holatda qayta urinishning ma'nosi yo'q, ikkinchisida bor.
    return (
      <DetailShell>
        <p className="section-error">
          {error.status === 404 ? t('detailNotFound') : t('stateError')}
        </p>
      </DetailShell>
    )
  }

  if (!data) return null

  const name = pickLocale(data, language, 'name')
  const tizer = pickLocale(data, language, 'tizer')
  const description = pickLocale(data, language, 'description')

  return (
    <DetailShell>
      <h2 className='section-title'>{t('detailTitle')}</h2>
      <div className="row">
        <div className="col-md-6">
          <CategoryImage
            src={mediaUrl(data.image)}
            alt={name}
            id={data.id}
            className="ProductDetail__placeholder"
            imgClassName="ProductDetail__image"
            testIdPrefix="detail-placeholder"
          />
        </div>

        <div className="col-md-6">
          <h4 className='model'><span>{t('detailModel')}</span> {data.code}</h4>
          <h4 className='name'>{name}</h4>
          {/* Nishon faqat tizer to'ldirilgan bo'lsa — bo'sh ko'k
              to'rtburchak chiqib qolmasin */}
          {tizer && <div className='professional'>{tizer}</div>}
          <p className='description'>{description}</p>
        </div>
      </div>
    </DetailShell>
  )
}
```

- [ ] **Step 4: Marshrutni yangilash**

`src/App.jsx` da 27-qatordagi marshrutni almashtiring:

```jsx
        <Route path='/products/:id' element={<ProductDetail />} />
```

Eski `/products-detail` yo'li o'chiriladi — unga hech narsa havola qilmaydi va endi `:id` siz sahifa ma'noga ega emas.

- [ ] **Step 5: SCSS — rasm, plashka va skeleton**

Sahifa `ProductDetail__image` / `ProductDetail__placeholder` / `ProductDetail__skeleton` klasslarini ishlatadi, lekin ular hali e'lon qilinmagan. `src/App.scss` da `.ProductDetail {` blokining ichiga, `.row {` blokidan **oldin** (554-qator atrofida) qo'shing:

```scss
  &__image {
    width: 100%;
    aspect-ratio: 1 / 1;
    object-fit: contain;
    background: #fff;
    border-radius: 12px;
  }

  &__placeholder {
    @extend %media-tile-placeholder;
  }

  // Yuklanish paytida sahifa balandligi taxminan saqlanadi — ma'lumot
  // kelganda kontent "sakramaydi".
  &__skeleton {
    height: 320px;
    border-radius: 12px;
    background: #eceef1;
  }
```

**Diqqat:** `%media-tile-placeholder` `src/App.scss:1665` da e'lon qilingan. Sass `@extend` faylning istalgan joyidan ishlaydi, tartib muhim emas.

- [ ] **Step 6: Testlarni tekshirish**

Run: `npx vitest run src/pages/ProductDetail.test.jsx`
Expected: PASS (8 ta test)

- [ ] **Step 7: Coverage testini tekshirish**

Run: `npx vitest run src/i18n/coverage.test.jsx`
Expected: PASS — `ProductDetail.jsx` dagi qattiq yozilgan kirill matni endi yo'q

- [ ] **Step 8: To'liq to'plam va lint**

Run: `npm test && npm run lint`
Expected: **0 yiqilish**, lint toza

- [ ] **Step 9: Commit**

```bash
git add src/pages/ProductDetail.jsx src/pages/ProductDetail.test.jsx src/App.jsx src/App.scss
git commit -m "feat: mahsulot detali sahifasini APIga ulash

/products-detail -> /products/:id. Ma'lumot GET /api/product/<id>/ dan.
404 va boshqa xatolar alohida xabar ko'rsatadi."
```

---

### Task 6: `ProductGallery` — rasm galereyasi

**Files:**
- Create: `src/components/ProductGallery.jsx`
- Create: `src/components/ProductGallery.test.jsx`
- Modify: `src/pages/ProductDetail.jsx` (rasm ustuni)
- Modify: `src/pages/ProductDetail.test.jsx` (rasm testini yangilash)
- Modify: `src/App.scss`

**Interfaces:**
- Consumes: `mediaUrl`, `CategoryImage`
- Produces: `<ProductGallery images={[{id, image, order}]} cover={string|null} alt={string} productId={number} />`. Ichida `activeIndex` state saqlaydi.

- [ ] **Step 1: Yiqiladigan testlarni yozish**

`src/components/ProductGallery.test.jsx` yarating:

```jsx
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProductGallery from './ProductGallery'

const IMAGES = [
  { id: 1, image: 'https://api.kebo-group.uz/media/products/a.png', order: 1 },
  { id: 2, image: 'https://api.kebo-group.uz/media/products/b.png', order: 2 },
]

beforeEach(() => { vi.restoreAllMocks() })

describe('ProductGallery', () => {
  it('birinchi rasmni asosiy qilib ko\'rsatadi', () => {
    render(<ProductGallery images={IMAGES} cover={null} alt="Клей" productId={7} />)

    expect(screen.getByTestId('gallery-main')).toHaveAttribute('src', IMAGES[0].image)
  })

  it('miniatyura bosilganda asosiy rasm almashadi', async () => {
    const user = userEvent.setup()
    render(<ProductGallery images={IMAGES} cover={null} alt="Клей" productId={7} />)

    await user.click(screen.getByTestId('gallery-thumb-1'))

    expect(screen.getByTestId('gallery-main')).toHaveAttribute('src', IMAGES[1].image)
  })

  it('bitta rasmda tasma chizilmaydi', () => {
    render(<ProductGallery images={[IMAGES[0]]} cover={null} alt="Клей" productId={7} />)

    expect(screen.getByTestId('gallery-main')).toBeInTheDocument()
    expect(screen.queryByTestId('gallery-thumbs')).toBeNull()
  })

  it('images bo\'sh bo\'lsa cover rasmiga tushadi', () => {
    render(
      <ProductGallery
        images={[]}
        cover="https://api.kebo-group.uz/media/products/cover.png"
        alt="Клей"
        productId={7}
      />
    )

    expect(screen.getByTestId('gallery-main'))
      .toHaveAttribute('src', 'https://api.kebo-group.uz/media/products/cover.png')
    expect(screen.queryByTestId('gallery-thumbs')).toBeNull()
  })

  it('rasm umuman bo\'lmasa plashka ko\'rsatadi', () => {
    render(<ProductGallery images={[]} cover={null} alt="Клей" productId={7} />)

    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByTestId('detail-placeholder-7')).toBeInTheDocument()
  })

  it('images bor bo\'lsa cover qo\'shimcha element sifatida qo\'shilmaydi', () => {
    // Backend Product.image ni signal orqali images[0] ga teng qilib
    // saqlaydi. Agar cover ham ro'yxatga qo'shilsa, birinchi rasm ikki
    // marta ko'rinardi.
    render(
      <ProductGallery
        images={IMAGES}
        cover={IMAGES[0].image}
        alt="Клей"
        productId={7}
      />
    )

    expect(screen.getAllByRole('img')).toHaveLength(3) // 1 asosiy + 2 miniatyura
  })
})
```

- [ ] **Step 2: Testlar yiqilishini tekshirish**

Run: `npx vitest run src/components/ProductGallery.test.jsx`
Expected: FAIL — `Failed to resolve import "./ProductGallery"`

- [ ] **Step 3: Komponentni yozish**

`src/components/ProductGallery.jsx` yarating:

```jsx
import { useState } from 'react'
import { mediaUrl } from '../api/client'
import CategoryImage from './CategoryImage'

// Rasmlar ro'yxati aniq shu tartibda hosil bo'ladi:
//   1. images[] bo'sh emas  -> o'shani ishlatamiz (backend `order, id`
//      bo'yicha saralab beradi, frontend qayta saralamaydi)
//   2. images[] bo'sh, cover bor -> bitta elementli ro'yxat
//   3. ikkalasi ham bo'sh -> bo'sh ro'yxat, plashka chiziladi
//
// cover (Product.image) backendda signal orqali images[0] ga teng qilib
// saqlanadi, shuning uchun u QO'SHIMCHA element emas, faqat FALLBACK —
// aks holda birinchi rasm galereyada ikki marta ko'rinardi.
function toSources(images, cover) {
  if (images && images.length > 0) return images.map((i) => mediaUrl(i.image))
  const single = mediaUrl(cover)
  return single ? [single] : []
}

export default function ProductGallery({ images, cover, alt, productId }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const sources = toSources(images, cover)

  if (sources.length === 0) {
    return (
      <CategoryImage
        src=""
        alt={alt}
        id={productId}
        className="ProductDetail__placeholder"
        testIdPrefix="detail-placeholder"
      />
    )
  }

  // Himoya: mahsulot almashsa activeIndex eski ro'yxatdan qolib ketishi
  // mumkin. Ro'yxat chegarasidan chiqqan indeks <img src={undefined}>
  // berardi, shuning uchun 0 ga tushamiz.
  const safeIndex = activeIndex < sources.length ? activeIndex : 0

  return (
    <div className="ProductDetail__gallery">
      <img
        className="ProductDetail__image"
        data-testid="gallery-main"
        src={sources[safeIndex]}
        alt={alt}
      />

      {sources.length > 1 && (
        <div className="ProductDetail__thumbs" data-testid="gallery-thumbs">
          {sources.map((src, i) => (
            <button
              type="button"
              key={src}
              data-testid={`gallery-thumb-${i}`}
              className={
                'ProductDetail__thumb' +
                (i === safeIndex ? ' ProductDetail__thumb--active' : '')
              }
              onClick={() => setActiveIndex(i)}
            >
              <img src={src} alt={alt} loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 4: Testlarni tekshirish**

Run: `npx vitest run src/components/ProductGallery.test.jsx`
Expected: PASS (6 ta test)

- [ ] **Step 5: `ProductDetail` ga ulash**

`src/pages/ProductDetail.jsx` da `CategoryImage` importini `ProductGallery` ga almashtiring:

```jsx
import ProductGallery from '../components/ProductGallery'
```

`mediaUrl` va `CategoryImage` importlari endi kerak emas — o'chiring (oxirgisini `ProductGallery` o'zi ishlatadi).

Rasm ustunini almashtiring:

```jsx
        <div className="col-md-6">
          <ProductGallery
            images={data.images}
            cover={data.image}
            alt={name}
            productId={data.id}
          />
        </div>
```

- [ ] **Step 6: `ProductDetail` testini yangilash**

`src/pages/ProductDetail.test.jsx` da `'rasm bo\'lmasa img emas, plashka ko\'rsatadi'` testi endi `ProductGallery` orqali ishlaydi — o'zgartirish shart emas, chunki `testIdPrefix` bir xil. Uning ostiga galereya ulanganini isbotlovchi test qo'shing:

```jsx
  it('galereya rasmlarini ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchProduct').mockResolvedValue({
      ...PRODUCT,
      images: [
        { id: 1, image: 'https://api.kebo-group.uz/media/products/a.png', order: 1 },
        { id: 2, image: 'https://api.kebo-group.uz/media/products/b.png', order: 2 },
      ],
    })
    renderDetail()

    await waitFor(() => expect(screen.getByTestId('gallery-main')).toBeInTheDocument())
    expect(screen.getByTestId('gallery-thumbs')).toBeInTheDocument()
  })
```

- [ ] **Step 7: SCSS qo'shish**

`&__image`, `&__placeholder` va `&__skeleton` Task 5 da allaqachon qo'shilgan — ularni takrorlamang. `src/App.scss` da `.ProductDetail` blokining ichiga, `&__image` dan **oldin** faqat quyidagilarni qo'shing:

```scss
  &__gallery {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__thumbs {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  // Miniatyura <button> — klaviatura bilan ham tanlansin. Brauzerning
  // standart tugma ko'rinishi olib tashlanadi, lekin :focus-visible
  // qoldiriladi (a11y).
  &__thumb {
    width: 72px;
    aspect-ratio: 1 / 1;
    padding: 4px;
    border: 2px solid #eceef1;
    border-radius: 8px;
    background: #fff;
    cursor: pointer;

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    &--active {
      border-color: var(--brd-color, #143D60);
    }
  }
```

- [ ] **Step 8: To'liq to'plam va lint**

Run: `npm test && npm run lint`
Expected: 0 yiqilish, lint toza

- [ ] **Step 9: Commit**

```bash
git add src/components/ProductGallery.jsx src/components/ProductGallery.test.jsx \
        src/pages/ProductDetail.jsx src/pages/ProductDetail.test.jsx src/App.scss
git commit -m "feat: mahsulot detaliga rasm galereyasini qo'shish"
```

---

### Task 7: Mahsulot kartalarini detalga havola qilish

**Files:**
- Modify: `src/components/CatalogSection.jsx:127-145`
- Modify: `src/components/CatalogSection.test.jsx` (MemoryRouter + havola testi)
- Modify: `src/components/HomeProductsSection.jsx:30-45`
- Modify: `src/components/HomeProductsSection.test.jsx` (havola testi)
- Modify: `src/App.scss`

**Interfaces:**
- Consumes: `/products/:id` marshruti (Task 5)
- Produces: hech narsa — bu yakuniy foydalanuvchi oqimi

- [ ] **Step 1: `CatalogSection.test.jsx` ni Router bilan o'rash**

`CatalogSection.test.jsx` hozir Routersiz render qiladi — `<Link>` qo'shilishi bilan u "useNavigate() may be used only in the context of a Router" bilan yiqiladi. 3-qatorga import qo'shing:

```jsx
import { MemoryRouter } from 'react-router-dom'
```

48-50-qatordagi `renderCatalog` ni almashtiring:

```jsx
const renderCatalog = () =>
  render(
    <MemoryRouter>
      <LanguageProvider>
        <CatalogSection />
      </LanguageProvider>
    </MemoryRouter>
  )
```

- [ ] **Step 2: Yiqiladigan havola testlarini yozish**

`CatalogSection.test.jsx` dagi `describe` bloki oxiriga qo'shing:

```jsx
  it('mahsulot kartasi detal sahifasiga havola qiladi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)

    renderCatalog()

    await waitFor(() =>
      expect(screen.getByText('Санитарный силикон')).toBeInTheDocument())
    expect(screen.getByRole('link', { name: /Санитарный силикон/ }))
      .toHaveAttribute('href', '/products/1')
  })
```

`HomeProductsSection.test.jsx` dagi `describe` bloki oxiriga qo'shing:

```jsx
  it('mahsulot kartasi detal sahifasiga havola qiladi', async () => {
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue({
      count: 10, next: null, previous: null, results: TEN_PRODUCTS,
    })
    renderSection()

    await waitFor(() => expect(screen.getByText('Продукт 1')).toBeInTheDocument())
    // `$` anchori himoya uchun: TEN_PRODUCTS ichida "Продукт 10" ham bor.
    // Hozir HOME_LIMIT=8 uni kesib tashlaydi, lekin limit oshirilsa
    // anchorsiz regex ikkala elementga mos kelib, getByRole "bir nechta
    // element topildi" bilan yiqilardi. Havolaning accessible name'i kod va
    // nomdan yig'iladi ("КВ-100 Продукт 1") — shuning uchun anchor faqat
    // oxiriga qo'yiladi, boshiga emas.
    expect(screen.getByRole('link', { name: /Продукт 1$/ }))
      .toHaveAttribute('href', '/products/1')
  })
```

- [ ] **Step 3: Testlar yiqilishini tekshirish**

Run: `npx vitest run src/components/CatalogSection.test.jsx src/components/HomeProductsSection.test.jsx`
Expected: FAIL — ikkala yangi testda "Unable to find role='link'"

- [ ] **Step 4: `CatalogSection` kartasini havolaga aylantirish**

`src/components/CatalogSection.jsx` da 4-qatordan keyin import qo'shing:

```jsx
import { Link } from 'react-router-dom'
```

127-145-qatordagi karta bloki `<div className="ProductCard">` ni `<Link>` ga almashtiring:

```jsx
                  {items.map((p) => {
                    const name = pickLocale(p, language, 'name')
                    return (
                      <Link className="ProductCard" key={p.id} to={`/products/${p.id}`}>
                        <div className="ProductCard__imageWrap">
                          <span className="ProductCard__badge">{p.code}</span>
                          <CategoryImage
                            src={mediaUrl(p.image)}
                            alt={name}
                            id={`p${p.id}`}
                            className="ProductCard__placeholder"
                            imgClassName="ProductCard__image"
                            testIdPrefix="product-placeholder"
                          />
                        </div>
                        <p className="ProductCard__title">{name}</p>
                      </Link>
                    )
                  })}
```

- [ ] **Step 5: `HomeProductsSection` kartasini havolaga aylantirish**

`src/components/HomeProductsSection.jsx` da 2-qatordagi importni kengaytiring:

```jsx
import { Link, NavLink } from 'react-router-dom'
```

30-45-qatordagi blokni almashtiring:

```jsx
              <div className="col-md-3 block" key={p.id}>
                <Link className="product-card" to={`/products/${p.id}`}>
                  <div className="product-img">
                    <CategoryImage
                      src={mediaUrl(p.image)}
                      alt={name}
                      id={`h${p.id}`}
                      className="product-img__placeholder"
                      imgClassName="product-img__image"
                      testIdPrefix="home-product-placeholder"
                    />
                    <div className='model'>{p.code}</div>
                  </div>
                  <h3>{name}</h3>
                </Link>
              </div>
```

- [ ] **Step 6: SCSS — havola ko'rinishini tiklash**

`<div>` `<a>` ga aylandi, brauzer unga tagchiziq va ko'k rang beradi. `src/App.scss` da `.ProductCard {` blokining boshiga (1512-qator atrofida, `display: flex;` dan oldin) qo'shing:

```scss
  // Karta endi <a> — brauzerning standart havola ko'rinishini bosamiz,
  // aks holda sarlavha ko'k va tagchizilgan bo'lib chiqadi.
  text-decoration: none;
  color: inherit;
```

`.HomeProductsSection` ichidagi `.product-card {` blokining boshiga (824-qator atrofida) ham xuddi shuni qo'shing:

```scss
    text-decoration: none;
    color: inherit;
    display: block;
```

- [ ] **Step 7: Testlarni tekshirish**

Run: `npm test`
Expected: 0 yiqilish

- [ ] **Step 8: Lint va commit**

```bash
npm run lint
git add src/components/CatalogSection.jsx src/components/CatalogSection.test.jsx \
        src/components/HomeProductsSection.jsx src/components/HomeProductsSection.test.jsx \
        src/App.scss
git commit -m "feat: mahsulot kartalarini detal sahifasiga havola qilish"
```

---

### Task 8: Katalog filtrini URL dan boshqarish

**Files:**
- Modify: `src/components/CatalogSection.jsx:20, 26-30, 87, 108`
- Modify: `src/components/CatalogSection.test.jsx`

**Interfaces:**
- Consumes: `useSearchParams` (react-router-dom 7)
- Produces: `/products?category=<id>` shartnomasi. Task 9 shu manzilga havola qiladi.

- [ ] **Step 1: Yiqiladigan testlarni yozish**

`CatalogSection.test.jsx` da `renderCatalog` ni boshlang'ich URL qabul qiladigan qilib almashtiring:

```jsx
const renderCatalog = (initialUrl = '/products') =>
  render(
    <MemoryRouter initialEntries={[initialUrl]}>
      <LanguageProvider>
        <CatalogSection />
      </LanguageProvider>
    </MemoryRouter>
  )
```

`describe` bloki oxiriga qo'shing:

```jsx
  it('URL dagi ?category bilan ochilganda o\'sha filtr bilan so\'raydi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    const spy = vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(pageBFirst)

    renderCatalog('/products?category=2')

    await waitFor(() => expect(spy).toHaveBeenCalledWith({ category: 2 }))
    expect(screen.getByText('Товар категории B')).toBeInTheDocument()
  })

  it('sidebar tugmasi bosilganda URL yangilanadi', async () => {
    const user = userEvent.setup()
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)

    renderCatalog()
    await waitFor(() => expect(screen.getByText('Герметики')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Герметики' }))

    await waitFor(() =>
      expect(endpoints.fetchProducts).toHaveBeenCalledWith({ category: 2 }))
  })

  it('yaroqsiz ?category qiymati "Hammasi" deb qabul qilinadi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    const spy = vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)

    renderCatalog('/products?category=abc')

    // Filtrsiz so'rov — backend ham raqam bo'lmagan qiymatni e'tiborsiz
    // qoldiradi, ikki tomon bir xil ishlashi kerak.
    await waitFor(() => expect(spy).toHaveBeenCalledWith({}))
  })
```

**Diqqat:** `'Герметики'` — `CATEGORIES` fixturasidagi `name_ru` qiymati, uni aynan nusxalang. Bu so'z `Германия`ga o'xshaydi, xato ko'chirilsa test elementni topa olmaydi va sababi darrov ko'zga tashlanmaydi.

- [ ] **Step 2: Testlar yiqilishini tekshirish**

Run: `npx vitest run src/components/CatalogSection.test.jsx`
Expected: FAIL — hozir filtr URL dan o'qilmaydi

- [ ] **Step 3: `useSearchParams` ga o'tkazish**

`src/components/CatalogSection.jsx` da importni kengaytiring:

```jsx
import { Link, useSearchParams } from 'react-router-dom'
```

20-qatordagi `activeCategory` `useState` ini almashtiring:

```jsx
  // Filtr lokal state emas, URL da yashaydi: havola ulashsa bo'ladi,
  // sahifa yangilanganda saqlanadi va "orqaga" tugmasi to'g'ri ishlaydi.
  // Bosh sahifadagi kategoriya kartalari ham shu manzilga havola qiladi.
  const [searchParams, setSearchParams] = useSearchParams()
  const rawCategory = searchParams.get('category')
  // Yaroqsiz qiymat ("abc", "-1") -> null, ya'ni "Hammasi". Backend ham
  // raqam bo'lmagan qiymatni e'tiborsiz qoldiradi (views/product.py:
  // `category_id.isdigit()`), shuning uchun ikki tomon bir xil ishlaydi.
  const activeCategory = /^\d+$/.test(rawCategory ?? '') ? Number(rawCategory) : null

  const selectCategory = (id) => {
    // `replace: false` — kategoriya almashtirish tarixga yozilsin, shunda
    // "orqaga" oldingi filtrga qaytaradi.
    setSearchParams(id === null ? {} : { category: String(id) })
  }
```

87-qatordagi "Hammasi" tugmasining `onClick` ini almashtiring:

```jsx
              onClick={() => selectCategory(null)}
```

108-qatordagi kategoriya tugmasining `onClick` ini almashtiring:

```jsx
                    onClick={() => selectCategory(c.id)}
```

**Diqqat:** `useState` importi endi ham kerak (`items`, `next`, `loadingMore`, `moreError` uchun) — 1-qatordagi importga tegmang.

- [ ] **Step 4: Testlarni tekshirish**

Run: `npx vitest run src/components/CatalogSection.test.jsx`
Expected: PASS (14 ta test — boshlang'ich 10, Task 7 dan 1, bu taskdan 3)

- [ ] **Step 5: To'liq to'plam va lint**

Run: `npm test && npm run lint`
Expected: 0 yiqilish, lint toza

- [ ] **Step 6: Commit**

```bash
git add src/components/CatalogSection.jsx src/components/CatalogSection.test.jsx
git commit -m "feat: katalog filtrini URL query parametriga ko'chirish

/products?category=<id> — havola ulashsa bo'ladi, sahifa yangilanganda
filtr saqlanadi, brauzer 'orqaga' tugmasi to'g'ri ishlaydi."
```

---

### Task 9: Kategoriya kartalarini bosiladigan qilish

**Files:**
- Modify: `src/components/Category.jsx:64-76`
- Modify: `src/components/Category.test.jsx`
- Modify: `src/App.scss`

**Interfaces:**
- Consumes: `/products?category=<id>` shartnomasi (Task 8)
- Produces: hech narsa — yakuniy foydalanuvchi oqimi

- [ ] **Step 1: `Category.test.jsx` ni Router bilan o'rash**

3-qatordan keyin import qo'shing:

```jsx
import { MemoryRouter } from 'react-router-dom'
```

14-15-qatordagi `renderCategory` ni almashtiring:

```jsx
const renderCategory = () =>
  render(
    <MemoryRouter>
      <LanguageProvider>
        <Category />
      </LanguageProvider>
    </MemoryRouter>
  )
```

- [ ] **Step 2: Yiqiladigan testni yozish**

`describe` bloki oxiriga qo'shing:

```jsx
  it('karta filtrlangan katalogga havola qiladi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    renderCategory()

    await waitFor(() => expect(screen.getByText('Силиконы')).toBeInTheDocument())

    expect(screen.getByRole('link', { name: /Силиконы/ }))
      .toHaveAttribute('href', '/products?category=1')
    expect(screen.getByRole('link', { name: /Герметики/ }))
      .toHaveAttribute('href', '/products?category=2')
  })
```

- [ ] **Step 3: Test yiqilishini tekshirish**

Run: `npx vitest run src/components/Category.test.jsx`
Expected: FAIL — "Unable to find role='link'"

- [ ] **Step 4: Kartani havolaga aylantirish**

`src/components/Category.jsx` da 1-qatordan keyin import qo'shing:

```jsx
import { Link } from 'react-router-dom'
```

64-76-qatordagi blokni almashtiring:

```jsx
        {data.map((item) => {
          const name = pickLocale(item, language, 'name')
          return (
            <Link
              className="category-card"
              key={item.id}
              to={`/products?category=${item.id}`}
            >
              <div className="category-card__image">
                <CategoryImage src={mediaUrl(item.image)} alt={name} id={item.id} />
              </div>
              <div className="card-body">
                <p className="category-card__title">{name}</p>
              </div>
            </Link>
          )
        })}
```

- [ ] **Step 5: SCSS — havola ko'rinishini tiklash**

`src/App.scss` da `.Category` bloki ichidagi `.category-card {` blokining boshiga (625-qator atrofida, `display: flex;` dan oldin) qo'shing:

```scss
    // Karta endi <a> — standart havola ko'rinishi bosiladi
    text-decoration: none;
    color: inherit;
```

- [ ] **Step 6: Testlarni tekshirish**

Run: `npx vitest run src/components/Category.test.jsx`
Expected: PASS (7 ta test)

- [ ] **Step 7: To'liq to'plam va lint**

Run: `npm test && npm run lint`
Expected: 0 yiqilish, lint toza

- [ ] **Step 8: Commit**

```bash
git add src/components/Category.jsx src/components/Category.test.jsx src/App.scss
git commit -m "feat: kategoriya kartalarini filtrlangan katalogga havola qilish"
```

---

## Yakuniy tekshiruv

- [ ] `npm test` — 0 yiqilish
- [ ] `npm run lint` — toza
- [ ] `npm run build` — xatosiz
- [ ] `npm run dev` va brauzerda qo'lda tekshirish:
  - [ ] Bosh sahifada kategoriya kartasi bosilsa → `/products?category=<id>` ochiladi, sidebar'da o'sha kategoriya aktiv
  - [ ] Brauzerning "orqaga" tugmasi oldingi filtrga qaytaradi
  - [ ] `/products?category=2` manzilini to'g'ridan-to'g'ri ochish ishlaydi
  - [ ] Mahsulot kartasi bosilsa → `/products/<id>` ochiladi
  - [ ] `/products/999999` → "Товар не найден." (500 xatosi emas)
  - [ ] Til almashtirilsa detal sahifasidagi matnlar ham almashadi

**Eslatma:** productionda hozir mahsulot yo'q (`GET /api/product/` → `count: 0`), shuning uchun oxirgi uchta qo'lda tekshiruvni bajarish uchun admin panelga kamida bitta mahsulot kiritish kerak. Bu ishning qamrovi emas — kontent vazifasi.
