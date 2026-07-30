# kebo-front API Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `kebo-front` ni `https://api.kebo-group.uz` backendiga ulash va navbardagi bezak til tugmasini 4 tilli ishlaydigan dropdownga aylantirish.

**Architecture:** Ikki alohida til qatlami — statik interfeys matnlari uchun `i18next`, API maydonlari uchun `pickLocale(obj, lang, key)`. Ma'lumot `fetch` asosidagi yupqa `api/` qatlami va `useApi` hooki orqali olinadi. Kategoriya va mahsulot komponentlari hardcode massivlardan APIga o'tkaziladi; qolgan komponentlar hardcode qoladi, faqat matnlari `t()` ga o'tkaziladi.

**Tech Stack:** React 19, Vite 8, react-router-dom 7, i18next + react-i18next, Vitest + @testing-library/react, sass, bootstrap.

**Spec:** `docs/superpowers/specs/2026-07-30-frontend-api-integration-design.md`

## Global Constraints

- Ish katalogi: `/Users/umidjon/Desktop/apps/github/kebo-front` (repo `mirabdu11a/kebo-front`, branch `main`).
- Backend jonli va o'zgartirilmaydi: `https://api.kebo-group.uz`. Faqat 1-taskda production bazasiga kategoriya kiritiladi.
- API **faqat o'qish uchun**. Hech qachon POST/PUT/DELETE yuborilmaydi.
- API har javobda **4 tilning hammasini** qaytaradi (`name_ru`, `name_uz`, `name_en`, `name_zh`). Til almashtirilganda **qayta so'rov yuborilmaydi**.
- Default til `ru`. `localStorage` kaliti `KEBO_LANGUAGE`. Tillar tartibi: `ru`, `uz`, `en`, `zh`.
- `pickLocale` fallback zanjiri: tanlangan til → `ru` → `en` → tarjimasiz maydon. Bo'sh satr qaytarish oxirgi chora.
- `.env.development` va `.env.production` **git ga commit qilinadi** — Vite ularni build vaqtida singdiradi, build esa GitHub Actions'da bo'ladi. Maxfiy ma'lumot emas.
- Mahsulot detail sahifasi **qamrovdan tashqarida**. `/products/:id` route qo'shilmaydi.
- Adminda faqat Kategoriya va Mahsulot bor. Otzivlar, "Области применения", raqamlar, About/Kontakt matnlari hardcode qoladi.
- Har task oxirida commit. Prefikslar: `feat:`, `test:`, `chore:`, `fix:`.
- Build har taskdan keyin ishlashi shart: `npm run build` xatosiz.

---

### Task 1: Production bazasiga 10 ta kategoriyani kiritish

Frontend APIga ulanganda sayt bo'sh ko'rinmasligi uchun kategoriyalar oldindan kiritiladi. Bu **backend serverida** bajariladigan bir martalik ish; `kebo-front` repoga hech narsa qo'shilmaydi.

**Files:**
- Create (vaqtinchalik, serverda): `/tmp/seed_categories.py`
- Repo o'zgarishi: **yo'q**

**Interfaces:**
- Consumes: hech narsa
- Produces: `GET https://api.kebo-group.uz/api/category/` 10 ta yozuv qaytaradi, har biri `name_ru`/`name_uz`/`name_en`/`name_zh` to'ldirilgan

- [ ] **Step 1: Hozirgi holatni tekshirish**

```bash
curl -s https://api.kebo-group.uz/api/category/ | python3 -c "import sys,json;print(len(json.load(sys.stdin)),'kategoriya')"
```

Kutilgan: `0 kategoriya`. Agar 0 bo'lmasa — kimdir allaqachon kiritgan, 5-qadamdagi idempotentlik shuni hisobga oladi, davom eting.

- [ ] **Step 2: Seed skriptini yozish**

Serverga ulanish: `ssh root@38.242.229.191`. Diqqat — root shelli **fish**, shuning uchun ko'p qatorli skriptni albatta `bash -s` orqali uzating:

```bash
ssh root@38.242.229.191 'bash -s' < /tmp/seed_categories.sh
```

`/tmp/seed_categories.sh` mazmuni:

```bash
set -euo pipefail
cd /var/www/kebo
export $(grep -v '^$' .env | grep -v '^#' | xargs -d '\n')
./venv/bin/python manage.py shell <<'PY'
from apps.dashboard.models import Category

CATEGORIES = [
    ("Силиконы",            "Silikonlar",          "Silicones",               "硅胶"),
    ("Герметики",           "Germetiklar",         "Sealants",                "密封胶"),
    ("Монтажные клеи",      "Montaj yelimlari",    "Construction adhesives",  "安装胶"),
    ("Плиточные клеи",      "Plitka yelimlari",    "Tile adhesives",          "瓷砖胶"),
    ("Жидкий Фум",          "Suyuq FUM",           "Liquid thread sealant",   "液态生料带"),
    ("Аэрозольные краски",  "Aerozol bo'yoqlar",   "Spray paints",            "喷漆"),
    ("Монтажные пены",      "Montaj ko'piklari",   "Polyurethane foams",      "聚氨酯泡沫"),
    ("Смазочные материалы", "Moylash materiallari","Lubricants",              "润滑剂"),
    ("Очистители",          "Tozalagichlar",       "Cleaners",                "清洁剂"),
    ("Инструменты",         "Asboblar",            "Tools",                   "工具"),
]

created = updated = 0
for order, (ru, uz, en, zh) in enumerate(CATEGORIES, start=1):
    obj, is_new = Category.objects.update_or_create(
        name_ru=ru,
        defaults={"name_uz": uz, "name_en": en, "name_zh": zh, "order": order},
    )
    created += is_new
    updated += (not is_new)

print(f"yaratildi: {created}, yangilandi: {updated}, jami: {Category.objects.count()}")
PY
```

`update_or_create` `name_ru` bo'yicha qidiradi — skript qayta ishga tushirilsa dublikat yaratmaydi, faqat tarjimalarni yangilaydi.

- [ ] **Step 3: Skriptni ishga tushirish**

```bash
ssh root@38.242.229.191 'bash -s' < /tmp/seed_categories.sh
```

Kutilgan oxirgi qator: `yaratildi: 10, yangilandi: 0, jami: 10`

- [ ] **Step 4: API orqali tekshirish**

```bash
curl -s https://api.kebo-group.uz/api/category/ | python3 -m json.tool | head -20
curl -s https://api.kebo-group.uz/api/category/ | python3 -c "
import sys, json
d = json.load(sys.stdin)
print('jami:', len(d))
for c in d:
    missing = [k for k in ('name_ru','name_uz','name_en','name_zh') if not c.get(k)]
    if missing: print('  TO_LDIRILMAGAN', c['id'], missing)
print('rasm yo\'qlar:', sum(1 for c in d if not c.get('image')))
"
```

Kutilgan: `jami: 10`, to'ldirilmagan maydon yo'q, `rasm yo'qlar: 10` (rasmlarni admin keyin yuklaydi — bu normal).

- [ ] **Step 5: Tartibni tekshirish**

```bash
curl -s https://api.kebo-group.uz/api/category/ | python3 -c "
import sys,json
for c in json.load(sys.stdin): print(c['order'], c['name_ru'])
"
```

Kutilgan: 1..10 o'sish tartibida, `Силиконы` birinchi, `Инструменты` oxirgi.

- [ ] **Step 6: Vaqtinchalik faylni o'chirish**

```bash
rm -f /tmp/seed_categories.sh
ssh root@38.242.229.191 'rm -f /tmp/seed_categories.py'
```

Bu taskda repo o'zgarmagani uchun commit yo'q.

---

### Task 2: Test infratuzilmasi va API klienti

Vitest o'rnatiladi va `fetch` ustidagi yupqa qatlam yoziladi. Bu birinchi test yoziladigan task, shuning uchun konfiguratsiya ham shu yerda.

**Files:**
- Modify: `package.json` (devDeps + `test` skripti)
- Modify: `vite.config.js` (`test` bloki)
- Create: `src/test/setup.js`
- Create: `.env.development`, `.env.production`
- Create: `src/api/client.js`
- Test: `src/api/client.test.js`

**Interfaces:**
- Consumes: Task 1 dan jonli API (testlarda ishlatilmaydi — `fetch` mock qilinadi)
- Produces:
  - `apiGet(path: string): Promise<any>` — `${BASE_URL}${path}` ga GET, `res.ok` bo'lmasa `Error` tashlaydi
  - `mediaUrl(path: string|null): string` — absolyut URL bo'lsa o'zini, nisbiy bo'lsa `BASE_URL` bilan birlashtirib qaytaradi, `null`/bo'sh uchun `''`

- [ ] **Step 1: Bog'liqliklarni o'rnatish**

```bash
npm install -D vitest@^3 jsdom@^25 @testing-library/react@^16 @testing-library/jest-dom@^6 @testing-library/user-event@^14
```

- [ ] **Step 2: `package.json` ga test skriptlarini qo'shish**

`scripts` blokiga qo'shing (mavjudlarini o'chirmang):

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 3: `vite.config.js` ga test blokini qo'shish**

Faylni to'liq almashtiring:

```js
import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
  },
})
```

- [ ] **Step 4: Test setup faylini yaratish**

Create `src/test/setup.js`:

```js
import '@testing-library/jest-dom/vitest'
```

- [ ] **Step 5: Muhit fayllarini yaratish**

Create `.env.development`:

```
VITE_API_URL=https://api.kebo-group.uz
```

Create `.env.production`:

```
VITE_API_URL=https://api.kebo-group.uz
```

Ikkalasi bir xil — alohida test backendi yo'q. Bu fayllar commit qilinadi.

- [ ] **Step 6: Failing testni yozish**

Create `src/api/client.test.js`:

```js
import { describe, it, expect, vi, afterEach } from 'vitest'
import { apiGet, mediaUrl } from './client'

afterEach(() => { vi.restoreAllMocks() })

describe('apiGet', () => {
  it('BASE_URL ga yo\'lni qo\'shib so\'rov yuboradi', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true, status: 200, json: async () => [{ id: 1 }],
    })
    vi.stubGlobal('fetch', fetchMock)

    const data = await apiGet('/api/category/')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('https://api.kebo-group.uz/api/category/')
    expect(data).toEqual([{ id: 1 }])
  })

  it('javob ok bo\'lmasa xato tashlaydi va statusni xabarga qo\'shadi', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false, status: 500, json: async () => ({}),
    }))

    await expect(apiGet('/api/product/')).rejects.toThrow('500')
  })

  it('tarmoq xatosini yutmaydi', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('tarmoq yo\'q')))

    await expect(apiGet('/api/category/')).rejects.toThrow('tarmoq yo\'q')
  })
})

describe('mediaUrl', () => {
  it('absolyut URL ni o\'zgartirmaydi', () => {
    expect(mediaUrl('https://api.kebo-group.uz/media/x.png'))
      .toBe('https://api.kebo-group.uz/media/x.png')
  })

  it('nisbiy yo\'lga BASE_URL qo\'shadi', () => {
    expect(mediaUrl('/media/x.png')).toBe('https://api.kebo-group.uz/media/x.png')
  })

  it('null va bo\'sh qiymat uchun bo\'sh satr qaytaradi', () => {
    expect(mediaUrl(null)).toBe('')
    expect(mediaUrl('')).toBe('')
    expect(mediaUrl(undefined)).toBe('')
  })
})
```

- [ ] **Step 7: Testni ishga tushirib, fail bo'lishini ko'rish**

```bash
npm test
```

Kutilgan: FAIL — `Failed to resolve import "./client"`.

- [ ] **Step 8: Klientni yozish**

Create `src/api/client.js`:

```js
// Vite muhit o'zgaruvchilarini build vaqtida singdiradi. Build GitHub
// Actions'da bajariladi, shuning uchun .env.production repoda bo'lishi shart.
// Fallback — kimdir .env ni .gitignore ga qo'shib qo'yganda deploy jimgina
// buzilmasligi uchun.
const BASE_URL = import.meta.env.VITE_API_URL || 'https://api.kebo-group.uz'

export async function apiGet(path) {
  const res = await fetch(`${BASE_URL}${path}`)
  if (!res.ok) {
    throw new Error(`API ${path} so'rovi ${res.status} bilan tugadi`)
  }
  return res.json()
}

export function mediaUrl(path) {
  if (!path) return ''
  if (path.startsWith('http')) return path
  return `${BASE_URL}${path}`
}
```

- [ ] **Step 9: Testni ishga tushirib, o'tishini ko'rish**

```bash
npm test
```

Kutilgan: 6 test PASS.

- [ ] **Step 10: Build hali ishlashini tekshirish**

```bash
npm run build
```

Kutilgan: `✓ built in ...`, xato yo'q.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "test: vitest infratuzilmasi va API klienti

fetch ustidagi yupqa qatlam. .env fayllari commit qilinadi — Vite ularni
build vaqtida singdiradi, build esa CI da bajariladi."
```

---

### Task 3: Til qatlami — locale fayllar, i18next, kontekst, pickLocale

Ikki mexanizm: statik matnlar uchun `i18next`, API maydonlari uchun `pickLocale`.

**Files:**
- Create: `src/i18n/locales/ru.js`, `uz.js`, `en.js`, `zh.js`
- Create: `src/i18n/index.js`
- Create: `src/context/LanguageContext.jsx`
- Create: `src/utils/locale.js`
- Test: `src/utils/locale.test.js`
- Test: `src/i18n/locales/locales.test.js`
- Modify: `src/main.jsx`

**Interfaces:**
- Consumes: Task 2 dan test infratuzilmasi
- Produces:
  - `pickLocale(obj, lang, key): string`
  - `useLanguage(): { language: string, changeLanguage: (l: string) => void }`
  - `LanguageProvider` — `main.jsx` da `App` ni o'raydi
  - `LANGUAGES: [{ code, label, flag }]` — Task 4 dagi dropdown shundan o'qiydi
  - i18next `t(key)` — barcha komponentlar uchun

- [ ] **Step 1: Failing testlarni yozish**

Create `src/utils/locale.test.js`:

```js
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
})
```

Create `src/i18n/locales/locales.test.js`:

```js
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
```

Bu ikkinchi test muhim: yangi kalit qo'shilib bir tilda unutilsa, test darhol yiqiladi.

- [ ] **Step 2: Testlarni ishga tushirib, fail bo'lishini ko'rish**

```bash
npm test
```

Kutilgan: FAIL — `Failed to resolve import "./locale"` va `"./ru"`.

- [ ] **Step 3: `pickLocale` ni yozish**

Create `src/utils/locale.js`:

```js
// Tanlangan til bo'sh bo'lsa navbat bilan ru, keyin en ga tushadi.
// Sabab: admin panelda kontent-menejer avval ruschani kiritadi, qolgan
// tillar keyinroq to'ldiriladi. Fallback bo'lmasa sayt bo'sh joy ko'rsatadi.
const LANG_FALLBACK = ['ru', 'en']

export function pickLocale(obj, lang, key) {
  if (!obj) return ''
  const order = [lang, ...LANG_FALLBACK.filter((l) => l !== lang)]
  for (const l of order) {
    const value = obj[`${key}_${l}`]
    if (value) return value
  }
  return obj[key] || ''
}
```

- [ ] **Step 4: Locale fayllarini yozish**

Create `src/i18n/locales/ru.js`:

```js
// Manba til. Boshqa uchta fayl shu kalitlarni takrorlaydi.
//
// UZUN MATNLAR (aboutIntro, aboutValues*, aboutGeo*, aboutService*,
// aboutTeam*, reviewText) — marketing matni. Ularning uz/en/zh tarjimalari
// dastlabki variant, kontent-menejer tomonidan almashtirilishi kerak.
export default {
  // Navbar
  navHome: 'Главная',
  navAbout: 'О компании',
  navCatalog: 'Каталог',
  navContacts: 'Контакты',

  // HomeHeader
  heroTitle: 'Создаем надежность в каждой детали строительства.',
  heroSubtitle: 'KEBO — надежность, долговечность и качество для любых строительных и монтажных работ.',
  heroProducts: 'продукты',
  heroContacts: 'Контакты',

  // InfoNumbers
  statProducts: 'Виды продукции',
  statCategories: 'Категорий продукции',
  statPartners: 'Партнёров',
  statYears: 'Лет опыта',

  // HomeAbout / AboutBody
  aboutSectionTitle: 'О нашей компании',
  aboutBrand: 'КЕВО',
  aboutIntro: '«Кебо Узбекистан» — это магазин, специализирующийся на строительной химии, где вы найдете широкий ассортимент качественных материалов.',
  aboutMore: 'Подробнее',
  aboutValuesTitle: 'ЦЕННОСТИ НАШЕГО БРЕНДА',
  aboutValuesText: 'Каждый продукт KEBO — это символ качества, прочности и профессионализма.',
  aboutGeoTitle: 'ШИРОКАЯ ГЕОГРАФИЯ ДОСТАВКИ',
  aboutGeoText: 'Продукция KEBO доставляется по всей республике — от крупных строительных баз до небольших магазинов.',
  aboutServiceTitle: 'СЕРВИС И СОПРОВОЖДЕНИЕ',
  aboutServiceText: 'Наша команда всегда рядом — от консультации до доставки.',
  aboutTeamTitle: 'НАША КОМАНДА',
  aboutTeamText: 'За брендом KEBO стоят профессионалы, преданные своему делу.',

  // Category / Products
  categoriesTitle: 'Категории',
  productsTitle: 'Наша продукция',
  productsViewAll: 'Посмотреть все',
  catalogAll: 'Все',
  catalogShowMore: 'Показать больше',

  // AdviceSection
  adviceTitle: 'Области применения',
  adviceTile: 'Для плитки',
  adviceMounting: 'Для монтажных работ',
  advicePlumbing: 'Для сантехники',
  adviceWindows: 'Для окон и герметизации',
  adviceDrywall: 'Для гипсокартона',
  adviceFacade: 'Для фасадных работ',

  // Reviews
  reviewsTitle: 'Отзывы',
  reviewText: 'Использовали монтажную пену и силиконовые герметики KEBO на нескольких объектах. Продукция полностью оправдала ожидания: удобна в применении, устойчива к влаге и перепадам температуры.',

  // Contact
  contactsTitle: 'Контакты',
  contactFormTitle: 'СВЯЖИТЕСЬ С НАМИ',
  contactName: 'ИМЯ:',
  contactPhone: 'НОМЕР ТЕЛЕФОНА:',
  contactMessage: 'ВАШЕ СООБЩЕНИЕ:',
  contactSubmit: 'ОТПРАВИТЬ СООБЩЕНИЕ',
  contactNamePlaceholder: 'Введите ваше имя*',
  contactPhonePlaceholder: 'Введите ваш номер телефона*',
  contactMessagePlaceholder: 'Введите ваше сообщение',
  contactAddressTitle: 'Адрес производства:',
  contactAddress: 'г. Ташкент, Алмазарский район, махалля «Мискин».',
  contactBlockTitle: 'КОНТАКТЫ',
  contactSocial: 'Социальные сети',

  // Footer
  footerSitemap: 'Карта сайта',
  footerAddress: 'Адрес :',
  footerPhone: 'Телефон:',
  footerCopyright: '© KEBO 2026. Все права защищены.',

  // Holatlar
  stateLoading: 'Загрузка...',
  stateError: 'Не удалось загрузить данные. Попробуйте позже.',
}
```

Create `src/i18n/locales/uz.js`:

```js
export default {
  navHome: 'Bosh sahifa',
  navAbout: 'Kompaniya haqida',
  navCatalog: 'Katalog',
  navContacts: 'Kontaktlar',

  heroTitle: 'Qurilishning har bir detalida ishonchlilik yaratamiz.',
  heroSubtitle: 'KEBO — har qanday qurilish va montaj ishlari uchun ishonchlilik, uzoq muddatlilik va sifat.',
  heroProducts: 'mahsulotlar',
  heroContacts: 'Kontaktlar',

  statProducts: 'Mahsulot turlari',
  statCategories: 'Mahsulot kategoriyalari',
  statPartners: 'Hamkorlar',
  statYears: 'Yillik tajriba',

  aboutSectionTitle: 'Kompaniyamiz haqida',
  aboutBrand: 'KEBO',
  aboutIntro: '«Kebo Uzbekistan» — qurilish kimyosiga ixtisoslashgan do\'kon, bu yerda sifatli materiallarning keng assortimentini topasiz.',
  aboutMore: 'Batafsil',
  aboutValuesTitle: 'BRENDIMIZ QADRIYATLARI',
  aboutValuesText: 'Har bir KEBO mahsuloti — sifat, mustahkamlik va professionallik ramzi.',
  aboutGeoTitle: 'KENG YETKAZIB BERISH GEOGRAFIYASI',
  aboutGeoText: 'KEBO mahsulotlari respublika bo\'ylab yetkaziladi — yirik qurilish bazalaridan kichik do\'konlargacha.',
  aboutServiceTitle: 'SERVIS VA QO\'LLAB-QUVVATLASH',
  aboutServiceText: 'Jamoamiz doim yoningizda — maslahatdan yetkazib berishgacha.',
  aboutTeamTitle: 'BIZNING JAMOA',
  aboutTeamText: 'KEBO brendi ortida o\'z ishiga sodiq professionallar turadi.',

  categoriesTitle: 'Kategoriyalar',
  productsTitle: 'Bizning mahsulotlar',
  productsViewAll: 'Hammasini ko\'rish',
  catalogAll: 'Hammasi',
  catalogShowMore: 'Ko\'proq ko\'rsatish',

  adviceTitle: 'Qo\'llash sohalari',
  adviceTile: 'Plitka uchun',
  adviceMounting: 'Montaj ishlari uchun',
  advicePlumbing: 'Santexnika uchun',
  adviceWindows: 'Deraza va germetizatsiya uchun',
  adviceDrywall: 'Gipsokarton uchun',
  adviceFacade: 'Fasad ishlari uchun',

  reviewsTitle: 'Sharhlar',
  reviewText: 'Bir necha obyektda KEBO montaj ko\'pigi va silikon germetiklaridan foydalandik. Mahsulot kutganimizdan chiqdi: qo\'llash qulay, namlik va harorat o\'zgarishiga chidamli.',

  contactsTitle: 'Kontaktlar',
  contactFormTitle: 'BIZ BILAN BOG\'LANING',
  contactName: 'ISM:',
  contactPhone: 'TELEFON RAQAMI:',
  contactMessage: 'XABARINGIZ:',
  contactSubmit: 'XABAR YUBORISH',
  contactNamePlaceholder: 'Ismingizni kiriting*',
  contactPhonePlaceholder: 'Telefon raqamingizni kiriting*',
  contactMessagePlaceholder: 'Xabaringizni kiriting',
  contactAddressTitle: 'Ishlab chiqarish manzili:',
  contactAddress: 'Toshkent sh., Olmazor tumani, «Miskin» mahallasi.',
  contactBlockTitle: 'KONTAKTLAR',
  contactSocial: 'Ijtimoiy tarmoqlar',

  footerSitemap: 'Sayt xaritasi',
  footerAddress: 'Manzil :',
  footerPhone: 'Telefon:',
  footerCopyright: '© KEBO 2026. Barcha huquqlar himoyalangan.',

  stateLoading: 'Yuklanmoqda...',
  stateError: 'Ma\'lumotlarni yuklab bo\'lmadi. Keyinroq urinib ko\'ring.',
}
```

Create `src/i18n/locales/en.js`:

```js
export default {
  navHome: 'Home',
  navAbout: 'About',
  navCatalog: 'Catalog',
  navContacts: 'Contacts',

  heroTitle: 'We build reliability into every detail of construction.',
  heroSubtitle: 'KEBO — reliability, durability and quality for any construction and installation work.',
  heroProducts: 'products',
  heroContacts: 'Contacts',

  statProducts: 'Product types',
  statCategories: 'Product categories',
  statPartners: 'Partners',
  statYears: 'Years of experience',

  aboutSectionTitle: 'About our company',
  aboutBrand: 'KEBO',
  aboutIntro: '“Kebo Uzbekistan” is a store specialising in construction chemicals, offering a wide range of quality materials.',
  aboutMore: 'Read more',
  aboutValuesTitle: 'OUR BRAND VALUES',
  aboutValuesText: 'Every KEBO product is a mark of quality, durability and professionalism.',
  aboutGeoTitle: 'WIDE DELIVERY COVERAGE',
  aboutGeoText: 'KEBO products are delivered across the country — from large construction depots to small shops.',
  aboutServiceTitle: 'SERVICE AND SUPPORT',
  aboutServiceText: 'Our team is always close by — from consultation through to delivery.',
  aboutTeamTitle: 'OUR TEAM',
  aboutTeamText: 'Behind the KEBO brand stand professionals devoted to their craft.',

  categoriesTitle: 'Categories',
  productsTitle: 'Our products',
  productsViewAll: 'View all',
  catalogAll: 'All',
  catalogShowMore: 'Show more',

  adviceTitle: 'Applications',
  adviceTile: 'For tiling',
  adviceMounting: 'For installation work',
  advicePlumbing: 'For plumbing',
  adviceWindows: 'For windows and sealing',
  adviceDrywall: 'For drywall',
  adviceFacade: 'For facade work',

  reviewsTitle: 'Reviews',
  reviewText: 'We used KEBO polyurethane foam and silicone sealants on several sites. The products met expectations: easy to apply, resistant to moisture and temperature swings.',

  contactsTitle: 'Contacts',
  contactFormTitle: 'GET IN TOUCH',
  contactName: 'NAME:',
  contactPhone: 'PHONE NUMBER:',
  contactMessage: 'YOUR MESSAGE:',
  contactSubmit: 'SEND MESSAGE',
  contactNamePlaceholder: 'Enter your name*',
  contactPhonePlaceholder: 'Enter your phone number*',
  contactMessagePlaceholder: 'Enter your message',
  contactAddressTitle: 'Production address:',
  contactAddress: 'Tashkent, Olmazor district, “Miskin” mahalla.',
  contactBlockTitle: 'CONTACTS',
  contactSocial: 'Social media',

  footerSitemap: 'Sitemap',
  footerAddress: 'Address :',
  footerPhone: 'Phone:',
  footerCopyright: '© KEBO 2026. All rights reserved.',

  stateLoading: 'Loading...',
  stateError: 'Could not load data. Please try again later.',
}
```

Create `src/i18n/locales/zh.js`:

```js
export default {
  navHome: '首页',
  navAbout: '关于我们',
  navCatalog: '产品目录',
  navContacts: '联系方式',

  heroTitle: '为建筑的每个细节打造可靠品质。',
  heroSubtitle: 'KEBO — 为各类建筑与安装工程提供可靠、耐久与优质的产品。',
  heroProducts: '产品',
  heroContacts: '联系方式',

  statProducts: '产品种类',
  statCategories: '产品类别',
  statPartners: '合作伙伴',
  statYears: '年经验',

  aboutSectionTitle: '关于我们公司',
  aboutBrand: 'KEBO',
  aboutIntro: '“Kebo Uzbekistan” 是一家专营建筑化学品的商店，提供种类齐全的优质材料。',
  aboutMore: '了解更多',
  aboutValuesTitle: '我们的品牌价值',
  aboutValuesText: '每一件 KEBO 产品都是品质、耐久与专业的象征。',
  aboutGeoTitle: '广泛的配送范围',
  aboutGeoText: 'KEBO 产品配送至全国各地 — 从大型建材市场到小型商店。',
  aboutServiceTitle: '服务与支持',
  aboutServiceText: '我们的团队始终在您身边 — 从咨询到交付。',
  aboutTeamTitle: '我们的团队',
  aboutTeamText: 'KEBO 品牌的背后是一群敬业的专业人士。',

  categoriesTitle: '产品类别',
  productsTitle: '我们的产品',
  productsViewAll: '查看全部',
  catalogAll: '全部',
  catalogShowMore: '显示更多',

  adviceTitle: '应用领域',
  adviceTile: '瓷砖施工',
  adviceMounting: '安装工程',
  advicePlumbing: '给排水工程',
  adviceWindows: '门窗与密封',
  adviceDrywall: '石膏板施工',
  adviceFacade: '外墙工程',

  reviewsTitle: '客户评价',
  reviewText: '我们在多个项目中使用了 KEBO 的聚氨酯泡沫和硅酮密封胶。产品符合预期：施工方便，耐潮湿和温差变化。',

  contactsTitle: '联系方式',
  contactFormTitle: '联系我们',
  contactName: '姓名：',
  contactPhone: '电话号码：',
  contactMessage: '您的留言：',
  contactSubmit: '发送留言',
  contactNamePlaceholder: '请输入您的姓名*',
  contactPhonePlaceholder: '请输入您的电话号码*',
  contactMessagePlaceholder: '请输入您的留言',
  contactAddressTitle: '生产地址：',
  contactAddress: '塔什干市，奥尔马佐尔区，“Miskin” 社区。',
  contactBlockTitle: '联系方式',
  contactSocial: '社交媒体',

  footerSitemap: '网站地图',
  footerAddress: '地址：',
  footerPhone: '电话：',
  footerCopyright: '© KEBO 2026. 版权所有。',

  stateLoading: '加载中...',
  stateError: '无法加载数据，请稍后重试。',
}
```

- [ ] **Step 5: i18next ni o'rnatish va sozlash**

```bash
npm install i18next@^24 react-i18next@^15
```

Create `src/i18n/index.js`:

```js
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
```

- [ ] **Step 6: `LanguageContext` ni yozish**

Create `src/context/LanguageContext.jsx`:

```jsx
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
```

- [ ] **Step 7: `main.jsx` ga ulash**

Modify `src/main.jsx`:

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './i18n'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { LanguageProvider } from './context/LanguageContext.jsx'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <StrictMode>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </StrictMode>
  </BrowserRouter>
)
```

- [ ] **Step 8: Testlarni ishga tushirib, o'tishini ko'rish**

```bash
npm test
```

Kutilgan: 15 test PASS (Task 2 dan 6 + `pickLocale` dan 7 + locale fayllardan 2).

Agar `locales.test.js` yiqilsa — bir tilda kalit unutilgan yoki bo'sh. Xato xabari qaysi til va qaysi kalitni aytadi.

- [ ] **Step 9: Build**

```bash
npm run build
```

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: 4 tilli qatlam — i18next, LanguageContext, pickLocale

Ikki mexanizm: statik matnlar i18next orqali, API maydonlari pickLocale
orqali (tanlangan til -> ru -> en fallback zanjiri bilan).

locales.test.js to'rt faylning kalitlari bir xil ekanini tekshiradi —
yangi kalit bir tilda unutilsa test yiqiladi."
```

---

### Task 4: Navbar til tugmasi

Hozir navbarda statik SVG rus bayrog'i va "ру" matni bor — bosilmaydi. U 4 variantli dropdownga aylantiriladi.

**Files:**
- Modify: `src/components/Navbar.jsx`
- Modify: `src/App.scss` (dropdown uslublari)
- Test: `src/components/Navbar.test.jsx`

**Interfaces:**
- Consumes: Task 3 dan `useLanguage()`, `LANGUAGES`, `t()`
- Produces: ishlaydigan til almashtirgich; boshqa tasklar unga bog'liq emas

- [ ] **Step 1: Failing testni yozish**

Create `src/components/Navbar.test.jsx`:

```jsx
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { LanguageProvider } from '../context/LanguageContext'
import { STORAGE_KEY } from '../i18n'
import Navbar from './Navbar'

function renderNavbar() {
  return render(
    <MemoryRouter>
      <LanguageProvider>
        <Navbar />
      </LanguageProvider>
    </MemoryRouter>
  )
}

beforeEach(() => {
  localStorage.clear()
})

describe('Navbar til almashtirgich', () => {
  it('boshlanishida joriy til ko\'rsatiladi', () => {
    renderNavbar()
    expect(screen.getByRole('button', { name: /Русский/i })).toBeInTheDocument()
  })

  it('bosilganda to\'rtta til variantini ochadi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: /Русский/i }))

    expect(screen.getByRole('option', { name: /Русский/ })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /O'zbekcha/ })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /English/ })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /中文/ })).toBeInTheDocument()
  })

  it('til tanlanganda menyu matnlari o\'zgaradi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    expect(screen.getByText('О компании')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Русский/i }))
    await user.click(screen.getByRole('option', { name: /English/ }))

    expect(screen.getByText('About')).toBeInTheDocument()
    expect(screen.queryByText('О компании')).not.toBeInTheDocument()
  })

  it('tanlangan tilni localStorage ga yozadi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: /Русский/i }))
    await user.click(screen.getByRole('option', { name: /O'zbekcha/ }))

    expect(localStorage.getItem(STORAGE_KEY)).toBe('uz')
  })

  it('Escape bosilganda menyu yopiladi', async () => {
    const user = userEvent.setup()
    renderNavbar()

    await user.click(screen.getByRole('button', { name: /Русский/i }))
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Testni ishga tushirib, fail bo'lishini ko'rish**

```bash
npm test src/components/Navbar.test.jsx
```

Kutilgan: FAIL — hozirgi Navbar da tugma yo'q, `getByRole('button', {name: /Русский/})` topilmaydi.

- [ ] **Step 3: `Navbar.jsx` ni yozish**

Faylni to'liq almashtiring:

```jsx
import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import logo from '../assets/logo.svg'
import { useLanguage } from '../context/LanguageContext'
import { LANGUAGES } from '../i18n'

export default function Navbar() {
  const { t } = useTranslation()
  const { language, changeLanguage } = useLanguage()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0]

  // Tashqariga bosilganda va Escape da yopiladi
  useEffect(() => {
    if (!open) return
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const select = (code) => {
    changeLanguage(code)
    setOpen(false)
  }

  return (
    <nav className='Navbar'>
      <div className="container">
        <div className="nav-body">
          <img src={logo} alt="kebo logo" />

          <ul className="nav-links">
            <li><NavLink to='/'>{t('navHome')}</NavLink></li>
            <li><NavLink to='/about'>{t('navAbout')}</NavLink></li>
            <li><NavLink to='/products'>{t('navCatalog')}</NavLink></li>
            <li><NavLink to='/contact'>{t('navContacts')}</NavLink></li>
          </ul>

          <div className='nav-contacts'>
            <div className='language' ref={wrapRef}>
              <button
                type="button"
                className='language__toggle'
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                <span className='language__flag'>{current.flag}</span>
                <span className='language__label'>{current.label}</span>
              </button>

              {open && (
                <ul className='language__menu' role="listbox">
                  {LANGUAGES.map((l) => (
                    <li key={l.code}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={l.code === language}
                        className={
                          'language__option' +
                          (l.code === language ? ' language__option--active' : '')
                        }
                        onClick={() => select(l.code)}
                      >
                        <span className='language__flag'>{l.flag}</span>
                        <span>{l.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <a href="tel:+998977559969">
              <div className='phone-number'>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M21.9999 16.9201V19.9201C22.0011 20.1986 21.944 20.4743 21.8324 20.7294C21.7209 20.9846 21.5572 21.2137 21.352 21.402C21.1468 21.5902 20.9045 21.7336 20.6407 21.8228C20.3769 21.912 20.0973 21.9452 19.8199 21.9201C16.7428 21.5857 13.7869 20.5342 11.1899 18.8501C8.77376 17.3148 6.72527 15.2663 5.18993 12.8501C3.49991 10.2413 2.44818 7.27109 2.11993 4.1801C2.09494 3.90356 2.12781 3.62486 2.21643 3.36172C2.30506 3.09859 2.4475 2.85679 2.6347 2.65172C2.82189 2.44665 3.04974 2.28281 3.30372 2.17062C3.55771 2.05843 3.83227 2.00036 4.10993 2.0001H7.10993C7.59524 1.99532 8.06573 2.16718 8.43369 2.48363C8.80166 2.80008 9.04201 3.23954 9.10993 3.7201C9.23656 4.68016 9.47138 5.62282 9.80993 6.5301C9.94448 6.88802 9.9736 7.27701 9.89384 7.65098C9.81408 8.02494 9.6288 8.36821 9.35993 8.6401L8.08993 9.9101C9.51349 12.4136 11.5864 14.4865 14.0899 15.9101L15.3599 14.6401C15.6318 14.3712 15.9751 14.1859 16.3491 14.1062C16.723 14.0264 17.112 14.0556 17.4699 14.1901C18.3772 14.5286 19.3199 14.7635 20.2799 14.8901C20.7657 14.9586 21.2093 15.2033 21.5265 15.5776C21.8436 15.9519 22.0121 16.4297 21.9999 16.9201Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                +998 97 755 99 69
              </div>
            </a>
          </div>
        </div>
      </div>
    </nav>
  )
}
```

Ikkita yon o'zgarish: telefon raqami `ContactBody.jsx` dagi haqiqiy raqamga (`+998 97 755 99 69`) moslandi — avval `+998(99) 999 99 99` o'rin egallovchi edi; va JSX atributlari `stroke-width` → `strokeWidth` ga tuzatildi (React konsolda ogohlantirish berardi).

- [ ] **Step 4: Dropdown uslublarini qo'shish**

`src/App.scss` faylining oxiriga qo'shing:

```scss
.language {
  position: relative;

  &__toggle {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 12px;
    background: transparent;
    border: 1px solid var(--brd-color, #143D60);
    border-radius: 999px;
    color: var(--brd-color, #143D60);
    font-size: 14px;
    cursor: pointer;
  }

  &__flag { font-size: 18px; line-height: 1; }

  &__menu {
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    z-index: 50;
    min-width: 170px;
    margin: 0;
    padding: 6px;
    list-style: none;
    background: #fff;
    border-radius: 12px;
    box-shadow: 0 8px 24px rgba(20, 61, 96, .18);
  }

  &__option {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 8px 12px;
    background: transparent;
    border: 0;
    border-radius: 8px;
    color: var(--brd-color, #143D60);
    font-size: 14px;
    text-align: left;
    cursor: pointer;

    &:hover { background: #f4f5f7; }
    &--active { font-weight: 600; background: #eceef1; }
  }
}
```

- [ ] **Step 5: Testni ishga tushirib, o'tishini ko'rish**

```bash
npm test
```

Kutilgan: 20 test PASS (oldingi 15 + Navbar dan 5).

- [ ] **Step 6: Brauzerda ko'rish**

```bash
npm run dev
```

`http://localhost:5173` ni oching va tasdiqlang: dropdown ochiladi, til tanlanganda menyu matnlari o'zgaradi, sahifa yangilanganda tanlangan til saqlanib qoladi.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: navbarda ishlaydigan til almashtirgich

Statik bayroq o'rniga 4 tilli dropdown. Tashqariga bosish va Escape
bilan yopiladi, tanlov localStorage da saqlanadi.

Yon o'zgarishlar: telefon raqami haqiqiysiga moslandi, SVG atributlari
React konvensiyasiga o'tkazildi."
```

---

### Task 5: `useApi` hooki va endpointlar

**Files:**
- Create: `src/hooks/useApi.js`
- Create: `src/api/endpoints.js`
- Test: `src/hooks/useApi.test.jsx`

**Interfaces:**
- Consumes: Task 2 dan `apiGet`
- Produces:
  - `useApi(fetcher, deps = []): { data, loading, error }` — `fetcher` argumentsiz `Promise` qaytaruvchi funksiya
  - `fetchCategories(): Promise<Array>`
  - `fetchProducts({ category, page } = {}): Promise<{count, next, previous, results}>`
  - `fetchUrl(url): Promise<any>` — `next` sahifasi uchun to'liq URL bilan

- [ ] **Step 1: Failing testni yozish**

Create `src/hooks/useApi.test.jsx`:

```jsx
import { describe, it, expect, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useApi } from './useApi'

describe('useApi', () => {
  it('boshlanishida loading true bo\'ladi', () => {
    const { result } = renderHook(() => useApi(() => new Promise(() => {})))
    expect(result.current.loading).toBe(true)
    expect(result.current.data).toBe(null)
    expect(result.current.error).toBe(null)
  })

  it('muvaffaqiyatda data to\'ladi va loading o\'chadi', async () => {
    const { result } = renderHook(() => useApi(() => Promise.resolve([{ id: 1 }])))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toEqual([{ id: 1 }])
    expect(result.current.error).toBe(null)
  })

  it('xatoda error to\'ladi va data null qoladi', async () => {
    const boom = new Error('500')
    const { result } = renderHook(() => useApi(() => Promise.reject(boom)))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe(boom)
    expect(result.current.data).toBe(null)
  })

  it('deps o\'zgarganda qayta so\'raydi', async () => {
    const fetcher = vi.fn().mockResolvedValue(['a'])
    const { result, rerender } = renderHook(
      ({ id }) => useApi(() => fetcher(id), [id]),
      { initialProps: { id: 1 } }
    )

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(fetcher).toHaveBeenCalledTimes(1)

    rerender({ id: 2 })
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2))
  })
})
```

- [ ] **Step 2: Testni ishga tushirib, fail bo'lishini ko'rish**

```bash
npm test src/hooks/useApi.test.jsx
```

Kutilgan: FAIL — `Failed to resolve import "./useApi"`.

- [ ] **Step 3: Hookni yozish**

Create `src/hooks/useApi.js`:

```js
import { useEffect, useState } from 'react'

// deps o'zgarganda qayta so'raydi. `alive` bayrog'i komponent unmount
// bo'lgach setState chaqirilmasligini ta'minlaydi.
export function useApi(fetcher, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError(null)

    fetcher()
      .then((result) => {
        if (!alive) return
        setData(result)
      })
      .catch((err) => {
        if (!alive) return
        setError(err)
        setData(null)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })

    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, loading, error }
}
```

- [ ] **Step 4: Endpointlarni yozish**

Create `src/api/endpoints.js`:

```js
import { apiGet } from './client'

export const fetchCategories = () => apiGet('/api/category/')

export function fetchProducts({ category, page } = {}) {
  const params = new URLSearchParams()
  if (category) params.set('category', String(category))
  if (page) params.set('page', String(page))
  const qs = params.toString()
  return apiGet(`/api/product/${qs ? `?${qs}` : ''}`)
}

// Sahifalashda backend to'liq `next` URL qaytaradi — uni shundayligicha
// ishlatamiz, qayta qurmaymiz.
export async function fetchUrl(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`API ${url} so'rovi ${res.status} bilan tugadi`)
  return res.json()
}
```

- [ ] **Step 5: Testni ishga tushirib, o'tishini ko'rish**

```bash
npm test
```

Kutilgan: 24 test PASS.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: useApi hooki va API endpointlari"
```

---

### Task 6: `Category` komponentini APIga ulash

Bu birinchi ma'lumot komponenti. Rasm yo'q bo'lgan holat shu yerda hal qilinadi — hozir jonli saytda 10 ta buzuq rasm bor.

**Files:**
- Modify: `src/components/Category.jsx`
- Create: `src/components/CategoryImage.jsx`
- Modify: `src/App.scss`
- Test: `src/components/Category.test.jsx`

**Interfaces:**
- Consumes: Task 3 dan `pickLocale`, `useLanguage`, `t`; Task 5 dan `useApi`, `fetchCategories`
- Produces: `CategoryImage` — Task 8 da `CatalogSection` ham ishlatishi mumkin

- [ ] **Step 1: Failing testni yozish**

Create `src/components/Category.test.jsx`:

```jsx
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { LanguageProvider } from '../context/LanguageContext'
import Category from './Category'
import * as endpoints from '../api/endpoints'

const CATEGORIES = [
  { id: 1, name_ru: 'Силиконы', name_uz: 'Silikonlar', name_en: 'Silicones', name_zh: '硅胶',
    image: 'https://api.kebo-group.uz/media/categories/s.png', order: 1 },
  { id: 2, name_ru: 'Герметики', name_uz: '', name_en: '', name_zh: '',
    image: null, order: 2 },
]

const renderCategory = () =>
  render(<LanguageProvider><Category /></LanguageProvider>)

beforeEach(() => { localStorage.clear(); vi.restoreAllMocks() })

describe('Category', () => {
  it('yuklanayotganda skeleton ko\'rsatadi', () => {
    vi.spyOn(endpoints, 'fetchCategories').mockReturnValue(new Promise(() => {}))
    renderCategory()
    expect(screen.getByTestId('category-skeleton')).toBeInTheDocument()
  })

  it('kategoriyalarni joriy tilda ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    renderCategory()

    await waitFor(() => expect(screen.getByText('Силиконы')).toBeInTheDocument())
    expect(screen.getByText('Герметики')).toBeInTheDocument()
  })

  it('tarjima bo\'sh bo\'lsa ruschaga tushadi', async () => {
    localStorage.setItem('KEBO_LANGUAGE', 'uz')
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    renderCategory()

    // 1-kategoriyaning uz tarjimasi bor
    await waitFor(() => expect(screen.getByText('Silikonlar')).toBeInTheDocument())
    // 2-kategoriyaniki yo'q — ruscha ko'rinadi
    expect(screen.getByText('Герметики')).toBeInTheDocument()
  })

  it('rasm null bo\'lsa img emas, placeholder ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    renderCategory()

    await waitFor(() => expect(screen.getByText('Герметики')).toBeInTheDocument())

    const images = screen.getAllByRole('img')
    expect(images).toHaveLength(1)
    expect(images[0]).toHaveAttribute('src', CATEGORIES[0].image)
    expect(screen.getByTestId('category-placeholder-2')).toBeInTheDocument()
  })

  it('xatoda xabar ko\'rsatadi va yiqilmaydi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockRejectedValue(new Error('500'))
    renderCategory()

    await waitFor(() =>
      expect(screen.getByText(/Не удалось загрузить/)).toBeInTheDocument())
  })

  it('ro\'yxat bo\'sh bo\'lsa bo\'limni yashiradi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue([])
    const { container } = renderCategory()

    await waitFor(() => expect(container.querySelector('.Category')).toBeNull())
  })
})
```

- [ ] **Step 2: Testni ishga tushirib, fail bo'lishini ko'rish**

```bash
npm test src/components/Category.test.jsx
```

Kutilgan: FAIL — hozirgi `Category.jsx` hardcode massivdan ishlaydi, `category-skeleton` topilmaydi.

**Agar `vi.spyOn(endpoints, 'fetchCategories')` mockni ushlamasa** — ya'ni
komponent haqiqiy `fetch` ni chaqirsa — bu ESM bilan bog'liq ma'lum tuzoq:
komponent `import { fetchCategories }` orqali funksiyani bevosita bog'lab
oladi. Bunday holatda `vi.mock` ga o'ting:

```js
vi.mock('../api/endpoints', () => ({
  fetchCategories: vi.fn(),
  fetchProducts: vi.fn(),
  fetchUrl: vi.fn(),
}))
import { fetchCategories } from '../api/endpoints'
// keyin har testda: fetchCategories.mockResolvedValue(CATEGORIES)
```

`vi.mock` fayl boshiga ko'tariladi, shuning uchun importlardan yuqorida
turgandek yozilsa ham ishlaydi. Bu o'zgarish `CatalogSection.test.jsx` ga
ham tegishli — ikkalasida bir xil yondashuv ishlatilsin.

- [ ] **Step 3: `CategoryImage` ni yozish**

Create `src/components/CategoryImage.jsx`:

```jsx
// Admin rasm yuklamagan bo'lsa `image` null keladi. Bunda <img> chizmaymiz —
// aks holda brauzer buzuq rasm ikonkasini ko'rsatadi. O'rniga nomning
// birinchi harfi bilan neytral plashka.
export default function CategoryImage({ src, alt, id }) {
  if (!src) {
    return (
      <div className='category-card__placeholder' data-testid={`category-placeholder-${id}`}>
        <span>{(alt || '?').trim().charAt(0).toUpperCase()}</span>
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" />
}
```

- [ ] **Step 4: `Category.jsx` ni yozish**

Faylni to'liq almashtiring:

```jsx
import { useTranslation } from 'react-i18next'
import { useApi } from '../hooks/useApi'
import { fetchCategories } from '../api/endpoints'
import { useLanguage } from '../context/LanguageContext'
import { pickLocale } from '../utils/locale'
import { mediaUrl } from '../api/client'
import CategoryImage from './CategoryImage'

export default function Category() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { data, loading, error } = useApi(fetchCategories)

  if (loading) {
    return (
      <section className='Category'>
        <div className="container">
          <div className="row">
            <h2 className="section-title">{t('categoriesTitle')}</h2>
            <div className="category-grid" data-testid="category-skeleton">
              {Array.from({ length: 10 }, (_, i) => (
                <div className="category-card category-card--skeleton" key={i} />
              ))}
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className='Category'>
        <div className="container">
          <div className="row">
            <h2 className="section-title">{t('categoriesTitle')}</h2>
            <p className="section-error">{t('stateError')}</p>
          </div>
        </div>
      </section>
    )
  }

  // Bo'sh ro'yxatda butun bo'lim yashiriladi — bo'sh sarlavha yaxshi ko'rinmaydi
  if (!data || data.length === 0) return null

  return (
    <section className='Category'>
      <div className="container">
        <div className="row">
          <h2 className="section-title">{t('categoriesTitle')}</h2>

          <div className="category-grid">
            {data.map((item) => {
              const name = pickLocale(item, language, 'name')
              return (
                <div className="category-card" key={item.id}>
                  <div className="category-card__image">
                    <CategoryImage src={mediaUrl(item.image)} alt={name} id={item.id} />
                  </div>
                  <p className="category-card__title">{name}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 5: Placeholder va skeleton uslublarini qo'shish**

`src/App.scss` oxiriga:

```scss
.category-card {
  &--skeleton {
    min-height: 150px;
    background: linear-gradient(90deg, #f4f5f7 25%, #eceef1 37%, #f4f5f7 63%);
    background-size: 400% 100%;
    animation: kebo-shimmer 1.4s ease infinite;
  }

  &__placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    aspect-ratio: 1 / 1;
    background: #eceef1;
    border-radius: 8px;
    color: var(--brd-color, #143D60);
    font-size: 32px;
    font-weight: 600;
  }
}

.section-error {
  padding: 24px 0;
  color: #9a9a9a;
}

@keyframes kebo-shimmer {
  0%   { background-position: 100% 50%; }
  100% { background-position: 0 50%; }
}
```

- [ ] **Step 6: Testni ishga tushirib, o'tishini ko'rish**

```bash
npm test
```

Kutilgan: 31 test PASS.

- [ ] **Step 7: Jonli API bilan brauzerda tekshirish**

```bash
npm run dev
```

Bosh sahifada 10 ta kategoriya APIdan kelishini, buzuq rasm yo'qligini (placeholder ko'rinishini), til almashtirilganda nomlar o'zgarishini tasdiqlang.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: Category komponenti APIdan ma'lumot oladi

Rasm yo'q bo'lsa buzuq <img> o'rniga placeholder — jonli saytdagi
10 ta buzuq rasm shu bilan yo'qoladi."
```

---

### Task 7: `HomeProductsSection` va `CatalogSection` ni APIga ulash

Ikkala komponent ham mahsulot ma'lumotini ishlatadi, shuning uchun bitta taskda.

**Files:**
- Modify: `src/components/HomeProductsSection.jsx`
- Modify: `src/components/CatalogSection.jsx`
- Test: `src/components/CatalogSection.test.jsx`

**Interfaces:**
- Consumes: Task 5 dan `fetchProducts`, `fetchUrl`, `useApi`; Task 6 dan `CategoryImage`
- Produces: yo'q (oxirgi ma'lumot komponentlari)

- [ ] **Step 1: Failing testni yozish**

Create `src/components/CatalogSection.test.jsx`:

```jsx
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LanguageProvider } from '../context/LanguageContext'
import CatalogSection from './CatalogSection'
import * as endpoints from '../api/endpoints'

const CATEGORIES = [
  { id: 1, name_ru: 'Силиконы', name_uz: 'Silikonlar', name_en: 'Silicones', name_zh: '硅胶', image: null, order: 1 },
  { id: 2, name_ru: 'Герметики', name_uz: 'Germetiklar', name_en: 'Sealants', name_zh: '密封胶', image: null, order: 2 },
]

const page1 = {
  count: 17, next: 'https://api.kebo-group.uz/api/product/?page=2', previous: null,
  results: [{
    id: 1, category: 1, code: 'КВ-101',
    name_ru: 'Санитарный силикон', name_uz: 'Sanitar silikon', name_en: 'Sanitary silicone', name_zh: '卫生硅胶',
    tizer_ru: '', tizer_uz: '', tizer_en: '', tizer_zh: '',
    image: null, order: 1,
  }],
}

const page2 = {
  count: 17, next: null, previous: 'https://api.kebo-group.uz/api/product/',
  results: [{
    id: 2, category: 1, code: 'КВ-102',
    name_ru: 'Второй продукт', name_uz: '', name_en: '', name_zh: '',
    tizer_ru: '', tizer_uz: '', tizer_en: '', tizer_zh: '',
    image: null, order: 2,
  }],
}

const renderCatalog = () =>
  render(<LanguageProvider><CatalogSection /></LanguageProvider>)

beforeEach(() => { localStorage.clear(); vi.restoreAllMocks() })

describe('CatalogSection', () => {
  it('kategoriyalar va mahsulotlarni ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)

    renderCatalog()

    await waitFor(() => expect(screen.getByText('Санитарный силикон')).toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Силиконы' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Все' })).toBeInTheDocument()
  })

  it('kategoriya tanlanganda filtr bilan qayta so\'raydi', async () => {
    const user = userEvent.setup()
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    const products = vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)

    renderCatalog()
    await waitFor(() => expect(screen.getByText('Санитарный силикон')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Герметики' }))

    await waitFor(() =>
      expect(products).toHaveBeenLastCalledWith({ category: 2 }))
  })

  it('"Показать больше" keyingi sahifani qo\'shadi', async () => {
    const user = userEvent.setup()
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page1)
    vi.spyOn(endpoints, 'fetchUrl').mockResolvedValue(page2)

    renderCatalog()
    await waitFor(() => expect(screen.getByText('Санитарный силикон')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: 'Показать больше' }))

    await waitFor(() => expect(screen.getByText('Второй продукт')).toBeInTheDocument())
    // birinchi sahifa saqlanib qoladi
    expect(screen.getByText('Санитарный силикон')).toBeInTheDocument()
  })

  it('next null bo\'lsa "Показать больше" ko\'rinmaydi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockResolvedValue(page2)

    renderCatalog()
    await waitFor(() => expect(screen.getByText('Второй продукт')).toBeInTheDocument())

    expect(screen.queryByRole('button', { name: 'Показать больше' })).not.toBeInTheDocument()
  })

  it('mahsulot xatosida xabar ko\'rsatadi', async () => {
    vi.spyOn(endpoints, 'fetchCategories').mockResolvedValue(CATEGORIES)
    vi.spyOn(endpoints, 'fetchProducts').mockRejectedValue(new Error('500'))

    renderCatalog()
    await waitFor(() =>
      expect(screen.getByText(/Не удалось загрузить/)).toBeInTheDocument())
  })
})
```

- [ ] **Step 2: Testni ishga tushirib, fail bo'lishini ko'rish**

```bash
npm test src/components/CatalogSection.test.jsx
```

Kutilgan: FAIL — hozirgi `CatalogSection` hardcode massivlardan ishlaydi.

- [ ] **Step 3: `CatalogSection.jsx` ni yozish**

Faylni to'liq almashtiring:

```jsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useApi } from '../hooks/useApi'
import { fetchCategories, fetchProducts, fetchUrl } from '../api/endpoints'
import { useLanguage } from '../context/LanguageContext'
import { pickLocale } from '../utils/locale'
import { mediaUrl } from '../api/client'
import CategoryImage from './CategoryImage'

export default function CatalogSection() {
  const { t } = useTranslation()
  const { language } = useLanguage()

  const [activeCategory, setActiveCategory] = useState(null) // null = "Hammasi"
  const [items, setItems] = useState([])
  const [next, setNext] = useState(null)
  const [loadingMore, setLoadingMore] = useState(false)

  const categories = useApi(fetchCategories)
  const products = useApi(
    () => fetchProducts(activeCategory ? { category: activeCategory } : {}),
    [activeCategory]
  )

  // Filtr o'zgarganda ro'yxat noldan quriladi; "ko'proq" bosilganda qo'shiladi
  useEffect(() => {
    if (!products.data) return
    setItems(products.data.results)
    setNext(products.data.next)
  }, [products.data])

  const showMore = async () => {
    if (!next) return
    setLoadingMore(true)
    try {
      const page = await fetchUrl(next)
      setItems((prev) => [...prev, ...page.results])
      setNext(page.next)
    } finally {
      setLoadingMore(false)
    }
  }

  return (
    <section className='CatalogSection'>
      <div className="container">
        <h2 className="CatalogSection__title">{t('productsTitle')}</h2>

        <div className="CatalogSection__body">
          <aside className="CatalogSection__sidebar">
            <button
              type="button"
              className={
                'CatalogSection__categoryBtn' +
                (activeCategory === null ? ' CatalogSection__categoryBtn--active' : '')
              }
              onClick={() => setActiveCategory(null)}
            >
              {t('catalogAll')}
            </button>

            {(categories.data ?? []).map((c) => (
              <button
                key={c.id}
                type="button"
                className={
                  'CatalogSection__categoryBtn' +
                  (activeCategory === c.id ? ' CatalogSection__categoryBtn--active' : '')
                }
                onClick={() => setActiveCategory(c.id)}
              >
                {pickLocale(c, language, 'name')}
              </button>
            ))}
          </aside>

          <div className="CatalogSection__content">
            {products.error ? (
              <p className="section-error">{t('stateError')}</p>
            ) : (
              <>
                <div className="CatalogSection__grid">
                  {items.map((p) => {
                    const name = pickLocale(p, language, 'name')
                    return (
                      <div className="ProductCard" key={p.id}>
                        <div className="ProductCard__imageWrap">
                          <span className="ProductCard__badge">{p.code}</span>
                          <CategoryImage src={mediaUrl(p.image)} alt={name} id={`p${p.id}`} />
                        </div>
                        <p className="ProductCard__title">{name}</p>
                      </div>
                    )
                  })}
                </div>

                {next && (
                  <div className="CatalogSection__more">
                    <button
                      type="button"
                      className="CatalogSection__moreBtn"
                      onClick={showMore}
                      disabled={loadingMore}
                    >
                      {loadingMore ? t('stateLoading') : t('catalogShowMore')}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
```

Kartalar endi `<button>` emas `<div>` — avvalgi `activeProductId` holati hech narsa qilmasdi (detail sahifa yo'q), shuning uchun olib tashlandi.

- [ ] **Step 4: `HomeProductsSection.jsx` ni yozish**

Faylni to'liq almashtiring — avval 8 ta bir xil karta qo'lda yozilgan edi:

```jsx
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router-dom'
import { useApi } from '../hooks/useApi'
import { fetchProducts } from '../api/endpoints'
import { useLanguage } from '../context/LanguageContext'
import { pickLocale } from '../utils/locale'
import { mediaUrl } from '../api/client'
import CategoryImage from './CategoryImage'

const HOME_LIMIT = 8

export default function HomeProductsSection() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { data, loading, error } = useApi(() => fetchProducts())

  if (loading || error) return null
  const items = (data?.results ?? []).slice(0, HOME_LIMIT)
  if (items.length === 0) return null

  return (
    <section className='HomeProductsSection'>
      <div className="container">
        <div className="row">
          <h2 className='section-title'>{t('productsTitle')}</h2>

          {items.map((p) => {
            const name = pickLocale(p, language, 'name')
            return (
              <div className="col-md-3 block" key={p.id}>
                <div className="product-card">
                  <div className="product-img">
                    <CategoryImage src={mediaUrl(p.image)} alt={name} id={`h${p.id}`} />
                    <div className='model'>{p.code}</div>
                  </div>
                  <h3>{name}</h3>
                </div>
              </div>
            )
          })}

          <div className='btn-block'>
            <NavLink to='/products'>
              <button className='more-btn'>{t('productsViewAll')}</button>
            </NavLink>
          </div>
        </div>
      </div>
    </section>
  )
}
```

Bosh sahifada xato bo'lsa butun bo'lim yashiriladi (`return null`) — bosh sahifa marketing sahifasi, u yerda xato xabari ortiqcha. Katalog sahifasida esa xabar ko'rsatiladi, chunki foydalanuvchi aynan mahsulot izlab kelgan.

- [ ] **Step 5: Testni ishga tushirib, o'tishini ko'rish**

```bash
npm test
```

Kutilgan: 36 test PASS.

- [ ] **Step 6: Brauzerda tekshirish**

```bash
npm run dev
```

`/products` sahifasida: kategoriya tanlansa mahsulotlar filtrlansin. Baza hozir bo'sh bo'lsa (mahsulot kiritilmagan) grid bo'sh bo'ladi — bu kutilgan.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: mahsulot komponentlari APIdan ma'lumot oladi

CatalogSection: kategoriya filtri va 'Показать больше' sahifalash.
HomeProductsSection: birinchi 8 ta mahsulot."
```

---

### Task 8: Qolgan komponentlarning matnlarini tarjimaga o'tkazish

Ma'lumot komponentlari tugadi. Qolgan komponentlarda hardcode ruscha matnlar `t()` ga o'tkaziladi.

**Files:**
- Modify: `src/components/HomeHeader.jsx`, `HomeAbout.jsx`, `InfoNumbers.jsx`, `AdviceSection.jsx`, `Reviews.jsx`, `ContactSection.jsx`, `ContactBody.jsx`, `AboutBody.jsx`, `Footer.jsx`
- Test: `src/i18n/coverage.test.jsx`

**Interfaces:**
- Consumes: Task 3 dan `t()`
- Produces: yo'q (oxirgi task)

- [ ] **Step 1: Qamrov testini yozish**

Create `src/i18n/coverage.test.jsx`:

```jsx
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
```

Bu test butun ishning yakuniy qorovuli — keyinchalik kimdir ruscha matnni to'g'ridan-to'g'ri yozsa, darhol yiqiladi.

- [ ] **Step 2: Testni ishga tushirib, fail bo'lishini ko'rish**

```bash
npm test src/i18n/coverage.test.jsx
```

Kutilgan: FAIL — ro'yxatda `AboutBody.jsx`, `ContactBody.jsx`, `Footer.jsx`, `HomeHeader.jsx`, `HomeAbout.jsx`, `InfoNumbers.jsx`, `AdviceSection.jsx`, `Reviews.jsx`, `ContactSection.jsx` dagi matnlar chiqadi. Bu ro'yxat sizning ish rejangiz.

- [ ] **Step 3: Har bir komponentni tarjimaga o'tkazish**

Har fayl uchun bir xil naqsh:

1. `import { useTranslation } from 'react-i18next'` qo'shing
2. Komponent ichida `const { t } = useTranslation()`
3. Ruscha matnni `{t('kalit')}` ga almashtiring — kalitlar Task 3 dagi `ru.js` da aniqlangan

Misol, `InfoNumbers.jsx` uchun pastki qismi:

```jsx
<div className="col-md-3 info-block">
  <CountUpNumber target="150+" />
  <p>{t('statProducts')}</p>
</div>
<div className="col-md-3 info-block">
  <CountUpNumber target="25+" />
  <p>{t('statCategories')}</p>
</div>
<div className="col-md-3 info-block">
  <CountUpNumber target="150+" />
  <p>{t('statPartners')}</p>
</div>
<div className="col-md-3 info-block">
  <CountUpNumber target="10+" />
  <p>{t('statYears')}</p>
</div>
```

`AdviceSection.jsx` da massiv kalitlarga o'tadi:

```jsx
const advices = [
  { id: 1, image: img1, titleKey: 'adviceTile',     area: 'a' },
  { id: 2, image: img2, titleKey: 'adviceMounting', area: 'b' },
  { id: 3, image: img3, titleKey: 'advicePlumbing', area: 'c' },
  { id: 4, image: img4, titleKey: 'adviceWindows',  area: 'd' },
  { id: 5, image: img5, titleKey: 'adviceDrywall',  area: 'e' },
  { id: 6, image: img6, titleKey: 'adviceFacade',   area: 'f' },
]
```

va renderda `{t(item.titleKey)}`, `alt={t(item.titleKey)}`.

`Reviews.jsx` da `reviewsData` massividagi `text` maydoni `t('reviewText')` ga almashadi; ism, username, reyting va avatar o'z holicha qoladi (ular tarjima qilinmaydi).

Raqamlar (`150+`, `25+`, `10+`) va telefon raqamlari tarjima qilinmaydi — ular hamma tilda bir xil.

- [ ] **Step 4: Testni qayta ishga tushirish**

```bash
npm test src/i18n/coverage.test.jsx
```

Ro'yxat bo'shashini kuzatib boring. Test o'tguncha 3-qadamni takrorlang.

- [ ] **Step 5: To'liq test to'plami**

```bash
npm test
```

Kutilgan: 37 test PASS.

- [ ] **Step 6: Barcha tillarni brauzerda tekshirish**

```bash
npm run dev
```

To'rt tilni ham aylanib chiqing. Har birida tasdiqlang: menyu, bosh sahifa, About, Katalog va Kontakt sahifalarida ruscha matn qolmagan (`ru` dan tashqari).

- [ ] **Step 7: Build va commit**

```bash
npm run build
git add -A
git commit -m "feat: qolgan komponentlarni tarjimaga o'tkazish

coverage.test.jsx hardcode kirill matni qolmaganini tekshiradi —
keyinchalik tarjimasiz matn qo'shilsa test yiqiladi."
```

---

### Task 9: Deploy va jonli tekshirish

**Files:** o'zgarish yo'q — mavjud CI ishlatiladi

**Interfaces:**
- Consumes: Task 1–8
- Produces: jonli sayt

- [ ] **Step 1: Push va CI ni kuzatish**

```bash
git push origin main
gh run watch --repo mirabdu11a/kebo-front --exit-status
```

Workflow build qiladi (Node 22.12), `dist/` ni serverga rsync qiladi va jonli saytdagi asset hashini build natijasi bilan solishtiradi.

- [ ] **Step 2: Jonli saytni tekshirish**

```bash
for u in https://kebo-group.uz/ https://kebo-group.uz/about https://kebo-group.uz/products https://kebo-group.uz/contact; do
  printf "%-40s %s\n" "$u" "$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$u")"
done
```

Kutilgan: hammasi 200.

- [ ] **Step 3: Kategoriyalar APIdan kelayotganini tasdiqlash**

```bash
curl -s --max-time 20 https://kebo-group.uz/ | grep -c "categories" || true
curl -s --max-time 20 https://api.kebo-group.uz/api/category/ | python3 -c "import sys,json;print('API kategoriyalari:',len(json.load(sys.stdin)))"
```

Sayt SPA bo'lgani uchun kategoriyalar HTML da emas, JS orqali yuklanadi — shuning uchun brauzerda ko'rish shart.

- [ ] **Step 4: Buzuq rasm qolmaganini tekshirish**

```bash
for i in silicone germetik jidkiy-fum; do
  ct=$(curl -s -o /dev/null -w '%{content_type}' --max-time 10 "https://kebo-group.uz/images/categories/$i.png")
  echo "  /images/categories/$i.png -> $ct"
done
```

Kutilgan: `text/html` — ya'ni bu yo'llar endi **umuman ishlatilmaydi**, chunki rasm APIdan keladi. Muhimi: brauzerda buzuq rasm ikonkasi ko'rinmasligi.

- [ ] **Step 5: Brauzerda yakuniy tekshirish**

`https://kebo-group.uz` ni oching va tasdiqlang:

- Kategoriyalar bo'limida 10 ta kategoriya, buzuq rasm yo'q (placeholder harflar ko'rinadi)
- Til dropdowni 4 tilni ko'rsatadi
- `O'zbekcha` tanlanganda menyu, sarlavhalar va kategoriya nomlari o'zbekcha
- Sahifa yangilanganda til saqlanib qoladi
- `/products` sahifasida kategoriya tugmalari APIdan kelgan
- Konsolda xato yo'q

- [ ] **Step 6: Ledgerga yozish**

Bu taskda kod o'zgarmaydi, commit yo'q. Natijani hisobotga yozing: qaysi tekshiruvlar o'tdi, qaysi biri brauzerda qo'lda bajarildi.

---

## Yakuniy holat

- 37 avtomatik test
- Kategoriya va mahsulot ma'lumotlari `https://api.kebo-group.uz` dan
- 4 tilli interfeys, til `localStorage` da saqlanadi
- Jonli saytdagi 10 ta buzuq rasm yo'qoldi
- `coverage.test.jsx` tarjimasiz matn qo'shilishini to'sadi

## Keyingi qadamlar (bu rejaga kirmaydi)

- Mahsulot detail sahifasi (`/products/:id`) — backendda `description` va rasm galereyasi tayyor, ishlatilmayapti
- Kategoriya rasmlarini admin panel orqali yuklash
- Kontakt formasini backendga ulash (hozir hech qayerga yubormaydi)
- `zh.js` va `uz.js` dagi marketing matnlarini kontent-menejer tekshiruvidan o'tkazish
