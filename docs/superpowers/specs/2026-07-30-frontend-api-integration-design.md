# kebo-front — API integratsiyasi va 4 tilli interfeys

**Sana:** 2026-07-30
**Holat:** tasdiqlangan
**Repo:** `mirabdu11a/kebo-front`

## Maqsad

`kebo-front` hozir butunlay hardcode: kategoriyalar, mahsulotlar va barcha
matnlar komponentlar ichida ruscha yozilgan. Bu ish uni
`https://api.kebo-group.uz` backendiga ulaydi va navbardagi bezak til
tugmasini ishlaydigan qiladi.

## Kontekst

Backend (`ummataliyev/kebo`) 2026-07-30 da jonli ishga tushdi. U 4 tilli
(uz/ru/en/zh) Unfold admin paneli va faqat o'qish uchun REST API beradi.
Admin panelda **faqat Kategoriya va Mahsulot** boshqariladi — bu ataylab
shunday tanlangan.

API muhim xususiyati: **har javobda 4 tilning hammasi birdan qaytadi**
(`name_ru`, `name_uz`, `name_en`, `name_zh`). Bu shuning uchunki frontend til
almashtirilganda qayta so'rov yubormasin.

Frontend hozirgi holati:
- Bog'liqliklar: `react`, `react-dom`, `react-router-dom`, `bootstrap`,
  `react-bootstrap`, `sass`. **Hech qanday HTTP kutubxona yoki i18n yo'q.**
- Routelar: `/`, `/about`, `/products`, `/contact`
- Build: Vite 8 + React 19, GitHub Actions'da (Node 22.12) build qilinib
  serverga rsync qilinadi

## Qamrov

### Kiradi

- API qatlami va `Category` / `Product` ma'lumotlarini ulash
- 4 tilli i18n: interfeys matnlari + API maydonlari
- Navbardagi til tugmasini ishlaydigan dropdownga aylantirish
- Yuklanish / xato / bo'sh holatlar
- Production bazasiga 10 ta kategoriyani 4 tilda kiritish (bir martalik)

### Kirmaydi

- **Mahsulot detail sahifasi.** Backendda `description` (WYSIWYG) va rasm
  galereyasi bor, lekin frontendda bunday route yo'q va bu ishda
  qo'shilmaydi. Kartalar hozirgi ko'rinishida qoladi.
- Otzivlar, "Области применения", raqamlar (InfoNumbers), bosh sahifa
  slaydlari, About/Kontakt matnlari — bular hardcode qoladi, faqat tarjima
  qilinadi. Adminda ular uchun model yo'q.
- Qidiruv, filtrlash (kategoriya filtridan tashqari), saralash
- Backendga yozish — API faqat o'qish uchun

## Struktura

Sayonar frontendidagi (`~/Desktop/apps/github/sayonar/frontend`) pattern
takrorlanadi, chunki jamoa unga tanish.

```
src/
├── api/
│   ├── client.js        apiGet(path), mediaUrl(path)
│   └── endpoints.js     fetchCategories(), fetchProducts(params)
├── hooks/
│   └── useApi.js        { data, loading, error }
├── i18n/
│   ├── index.js         i18next init
│   └── locales/
│       ├── ru.js  uz.js  en.js  zh.js
├── context/
│   └── LanguageContext.jsx
├── utils/
│   └── locale.js        pickLocale(obj, lang, key)
└── components/          mavjudlari ulanadi
```

Yangi bog'liqliklar: `i18next`, `react-i18next`.

`fetch` ishlatiladi, `axios` emas — bitta GET uchun qo'shimcha bog'liqlik
kerak emas (sayonar ham `fetch` ishlatadi).

## Muhit o'zgaruvchilari

```
.env.development   VITE_API_URL=https://api.kebo-group.uz
.env.production    VITE_API_URL=https://api.kebo-group.uz
```

Ikkalasi bir xil — alohida test backendi yo'q.

**Bu fayllar git ga commit qilinadi.** Ikki sabab:

1. Vite muhit o'zgaruvchilarini **build vaqtida** bundlega singdiradi, build
   esa GitHub Actions'da bajariladi. Fayl repoda bo'lmasa, CI build'ida
   `VITE_API_URL` bo'lmaydi.
2. Bu maxfiy ma'lumot emas — ochiq API manzili, u baribir brauzerdagi
   bundleda ko'rinadi.

`.gitignore` da hozir `.env` yozuvi yo'q, shuning uchun qo'shimcha o'zgarish
kerak emas. Agar keyinchalik kimdir `.env` ni `.gitignore` ga qo'shsa,
deploy jimgina buziladi — `client.js` dagi fallback shuning uchun ham
kerak:

```js
const BASE_URL = import.meta.env.VITE_API_URL || 'https://api.kebo-group.uz';
```

## API shartnomasi

Backend allaqachon jonli, quyidagilar tasdiqlangan:

```
GET /api/category/           sahifalanmaydi, yalang'och massiv
GET /api/product/            16 tadan sahifalanadi
    ?category=<id>           kategoriya filtri
```

`/api/category/` javobi:

```json
[{
  "id": 1,
  "name_ru": "Силиконы", "name_uz": "Silikonlar",
  "name_en": "Silicones", "name_zh": "硅胶",
  "image": "https://api.kebo-group.uz/media/categories/x.png",
  "order": 1
}]
```

`/api/product/` javobi:

```json
{
  "count": 40, "next": "https://api.kebo-group.uz/api/product/?page=2",
  "previous": null,
  "results": [{
    "id": 1, "category": 1, "code": "КВ-101",
    "name_ru": "...", "name_uz": "...", "name_en": "...", "name_zh": "...",
    "tizer_ru": "...", "tizer_uz": "...", "tizer_en": "...", "tizer_zh": "...",
    "image": "https://api.kebo-group.uz/media/products/x.png",
    "order": 1
  }]
}
```

`image` **absolyut URL** bo'lib keladi (`https://`) — backendda
`SECURE_PROXY_SSL_HEADER` sozlangani tekshirilgan. Shuning uchun
`mediaUrl()` odatda hech narsa qilmaydi, lekin nisbiy yo'l kelib qolsa
himoya sifatida qoladi.

`image` **`null` bo'lishi mumkin** — admin rasm yuklamagan bo'lsa.

## Til qatlami

Ikki alohida mexanizm, ularni chalkashtirmaslik kerak:

**1. Interfeys matnlari** — `i18next`, `t('categories')` ko'rinishida.
`App.jsx` da init qilinadi (sayonardagi kabi). ~65 ta unikal kalit.

**2. API maydonlari** — `pickLocale(obj, lang, key)`:

```js
const LANG_FALLBACK = ['ru', 'en'];

export function pickLocale(obj, lang, key) {
  if (!obj) return '';
  const order = [lang, ...LANG_FALLBACK.filter((l) => l !== lang)];
  for (const l of order) {
    const v = obj[`${key}_${l}`];
    if (v) return v;
  }
  return obj[key] || '';
}
```

Fallback muhim: admin `uz`/`en`/`zh` tarjimalarini kiritmagan bo'lsa bo'sh
joy emas, ruscha nom ko'rinadi.

Joriy til `LanguageContext` da, `localStorage` kaliti `KEBO_LANGUAGE`,
default `ru` (backend defaulti bilan bir xil).

## Til tugmasi

`Navbar.jsx` da hozir statik SVG rus bayrog'i va "ру" matni — bosilmaydi.
U 4 variantli dropdownga aylantiriladi: 🇷🇺 Русский, 🇺🇿 O'zbekcha,
🇬🇧 English, 🇨🇳 中文. Tanlov `LanguageContext` ga yoziladi va
`i18n.changeLanguage()` chaqiriladi.

Dropdown tashqarisiga bosilganda yopiladi va `Escape` tugmasiga javob
beradi.

## Ulanadigan komponentlar

| Komponent | Manba | Izoh |
|---|---|---|
| `Category.jsx` | `/api/category/` | 10 ta hardcode massiv olib tashlanadi |
| `HomeProductsSection.jsx` | `/api/product/` | Birinchi 8 ta; hozir 8 ta bir xil karta qo'lda yozilgan |
| `CatalogSection.jsx` | `/api/category/` + `/api/product/?category=` | Sidebar + grid + "Показать больше" |

`CatalogSection` da "Все" tugmasi filtrsiz so'rov yuboradi. "Показать больше"
javobdagi `next` URL ni ishlatadi va natijalarni mavjudlariga qo'shadi;
`next` `null` bo'lsa tugma yashiriladi.

Qolgan komponentlarda faqat matnlar `t()` ga o'tkaziladi.

## Rasmlar

Hozir `Category.jsx` `/images/categories/*.png` ga ishora qiladi, lekin
repoda `public/images/` papkasi yo'q — jonli saytda **10 ta buzuq rasm**
ko'rinadi. Bu ish uni hal qiladi: rasm endi `category.image` dan keladi.

`image` `null` bo'lsa **neytral placeholder** ko'rsatiladi (CSS bilan
chizilgan fon + kategoriya nomining birinchi harfi), `<img>` buzuq
ko'rinmaydi.

Diqqat, tekshirishda tuzoq bor: nginx SPA fallbacki
(`try_files $uri $uri/ /index.html`) tufayli mavjud bo'lmagan rasm ham
**HTTP 200** qaytaradi, ichida `index.html` bilan. Rasm bor-yo'qligini
faqat `content-type` bilan tekshirish mumkin.

## Holatlar

| Holat | Xatti-harakat |
|---|---|
| Yuklanmoqda | Skeleton kartalar — layout sakramaydi |
| Xato | Bo'lim o'rnida qisqa xabar (tarjima qilingan), sayt qolgani ishlayveradi |
| Bo'sh ro'yxat | Bo'lim yashiriladi |

`useApi` xatoni yutmaydi — `error` qaytaradi va komponent qaror qabul
qiladi. Bitta bo'limning xatosi butun sahifani yiqitmaydi.

## Production bazasini to'ldirish

Hozir baza bo'sh (0 kategoriya, 0 mahsulot). Frontend ulangach sayt bo'sh
ko'rinmasligi uchun 10 ta kategoriya 4 tilda kiritiladi. Bir martalik
Django `shell` skripti orqali, serverda.

| ru | uz | en | zh |
|---|---|---|---|
| Силиконы | Silikonlar | Silicones | 硅胶 |
| Герметики | Germetiklar | Sealants | 密封胶 |
| Монтажные клеи | Montaj yelimlari | Construction adhesives | 安装胶 |
| Плиточные клеи | Plitka yelimlari | Tile adhesives | 瓷砖胶 |
| Жидкий Фум | Suyuq FUM | Liquid thread sealant | 液态生料带 |
| Аэрозольные краски | Aerozol bo'yoqlar | Spray paints | 喷漆 |
| Монтажные пены | Montaj ko'piklari | Polyurethane foams | 聚氨酯泡沫 |
| Смазочные материалы | Moylash materiallari | Lubricants | 润滑剂 |
| Очистители | Tozalagichlar | Cleaners | 清洁剂 |
| Инструменты | Asboblar | Tools | 工具 |

`order` 1..10, ruscha nomlar frontenddagi hozirgi tartib bo'yicha.
Rasmlarsiz — ularni admin keyin yuklaydi.

**Uzbekcha, inglizcha va xitoycha tarjimalar tekshirilishi kerak** — ular
mening taxminim, ayniqsa xitoychasi. Skript idempotent bo'ladi: mavjud
kategoriyani nomi bo'yicha topib yangilaydi, dublikat yaratmaydi.

Mahsulotlarni foydalanuvchi admin panel orqali kiritadi.

## Tekshirish

Ish tugadi deyish uchun quyidagilar bajarilishi va natijasi ko'rsatilishi
kerak:

1. `npm run build` — xatosiz
2. Lokal `npm run dev` da:
   - Bosh sahifada 10 ta kategoriya APIdan keladi, buzuq rasm yo'q
   - Til dropdowni 4 tilni ko'rsatadi, tanlov `localStorage` da saqlanadi
   - `uz` tanlanganda: menyu va sarlavhalar o'zbekcha, kategoriya nomlari
     o'zbekcha (API `name_uz`)
   - Admin tarjima kiritmagan maydon ruscha ko'rinadi (fallback)
   - Katalogda kategoriya tanlanganda mahsulotlar filtrlanadi
   - API o'chirilganda (noto'g'ri `VITE_API_URL`) sayt yiqilmaydi, xato
     xabari ko'rinadi
3. Deploydan keyin jonli saytda:
   - `curl -s https://kebo-group.uz/ -o /dev/null -w '%{http_code}'` → 200
   - Kategoriya rasmlari `content-type: image/*` qaytaradi (yoki placeholder
     ishlatiladi — buzuq `<img>` yo'q)
   - GitHub Actions deploy yashil, asset hash tekshiruvi o'tadi

## Ochiq savollar

Yo'q. Mahsulot detail sahifasi ataylab qamrovdan tashqarida qoldirilgan —
kerak bo'lsa alohida ish sifatida qo'shiladi.
