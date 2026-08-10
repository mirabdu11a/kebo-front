# kebo-front — mahsulot detali va kategoriya havolalarini APIga ulash

**Sana:** 2026-08-10
**Holat:** tasdiqlangan
**Repo:** `mirabdu11a/kebo-front` (backend: `mirabdu11a/kebo`)

## Maqsad

`ProductDetail.jsx` — to'liq statik sahifa: ruscha matnlar va lokal PNG
qattiq yozilgan. Uni backenddagi `GET /api/product/<id>/` ga ulash kerak.
Bir vaqtning o'zida kategoriya kartalari bosiladigan qilinadi — ular
hozir jonsiz `<div>`lar, hech qayerga olib bormaydi.

## Kontekst

Backend (Django + DRF) hamma narsani allaqachon beradi:

| Endpoint | Nima qaytaradi |
|---|---|
| `GET /api/category/` | Sahifalanmagan ro'yxat: `id`, `name_ru/uz/en/zh`, `image`, `order` |
| `GET /api/product/?category=<id>` | Sahifalangan ro'yxat (`ProductList`) — `description` va galereyasiz |
| `GET /api/product/<id>/` | To'liq detal (`Product`) — `description_*` va `images[]` bilan |

Frontendning qaysi qismi ulangan:

- `Category.jsx`, `CatalogSection.jsx`, `HomeProductsSection.jsx` — **ulangan**
- `ProductDetail.jsx` — **ulanmagan**, `/products-detail` yo'li `:id`siz va
  unga hech bir karta havola qilmaydi

### Ikkita muhim kuzatuv

**1. Productionda mahsulot yo'q.** `GET /api/product/` hozir
`{"count": 0, "results": []}` qaytaradi. Ya'ni detal sahifasi admin
paneliga mahsulot kiritilmaguncha jonli ma'lumot ko'rsatmaydi. Bu ishning
qamrovi emas — kontent vazifasi — lekin qabul qilishda esda tutilsin.

**2. Test to'plami ish boshlanishidan oldin ham qizil.** 39 ta yiqilish,
shundan 33 tasi bu ishga aloqasi yo'q muhit nosozligi:

- Node 26.4 `globalThis` ga `localStorage` va `sessionStorage` ni
  qo'shadi (`--localstorage-file` berilmasa — `undefined` qiymat bilan)
- Vitest 4 ning `populateGlobal` funksiyasi jsdom window kalitini
  `globalThis` da allaqachon bor bo'lsa **o'tkazib yuboradi**, agar u
  qattiq yozilgan ro'yxatda bo'lmasa
  (`node_modules/vitest/dist/chunks/index.DC7d2Pf8.js:245`)
- `localStorage` o'sha ro'yxatda **yo'q** → jsdom ning haqiqiy
  `localStorage` i testlarga umuman yetib bormaydi

Qolgan 6 yiqilish — `coverage.test.jsx` ning `ProductDetail.jsx` dagi
qattiq yozilgan ruscha matnni to'g'ri aniqlashi. Bu ish uni yo'qotadi.

## Qamrov

### Kiradi

- `src/test/setup.js` ga `Storage` polifili (33 ta yiqilishni tuzatadi)
- Kategoriya kartalarini `/products?category=<id>` ga bosiladigan qilish
- `CatalogSection` filtrini URL query parametridan boshqarish
- `/products/:id` yo'li va `ProductDetail` ning APIga ulanishi
- `images[]` galereyasi (asosiy rasm + miniatyura tasmasi) va uning SCSS i
- Ikkala mahsulot kartasini (katalog va bosh sahifa) detalga havola qilish
- Yangi i18n kalitlari — to'rtala tilda
- Yuqoridagilarning testlari

### Kirmaydi

- Backendga o'zgarish. `tizer` maydonidan foydalanamiz, yangisini
  qo'shmaymiz.
- Admin panelga mahsulot yoki kategoriya rasmi kiritish — kontent ishi.
- `CatalogSection` ning sahifalash mantig'ini qayta yozish. `next` /
  `generationRef` mexanizmi ishlaydi, unga tegilmaydi.

## Qaror 0 — test muhitini tuzatish

`src/test/setup.js` ga xotiradagi `Storage` implementatsiyasi qo'shiladi,
faqat `globalThis.localStorage` `undefined` bo'lganda o'rnatiladi.

Nega shu yo'l:

- **Node ni tushirish** — CI va ishlab chiquvchilarni bog'lab qo'yadi
- **`happy-dom` ga o'tish** — butun to'plamni boshqa DOM ga ko'chirish,
  bitta muammo uchun juda katta o'zgarish
- **Polifil** — bir fayl, bog'liqliklarsiz, har qanday Node versiyasida
  ishlaydi. Shart (`if undefined`) tufayli nosozlik tuzatilgan Node yoki
  Vitest versiyasida polifil o'zini o'chiradi.

Bu alohida commit bo'ladi — feature bilan aralashmasin, chunki u
mustaqil xato tuzatishi.

## Qaror 1 — kategoriya → katalog filtri

**URL shartnomasi: `/products?category=<id>`.**

Query parametr, router state emas. Sabab: havola ulashsa bo'ladi, sahifa
yangilanganda filtr saqlanadi, brauzerning "orqaga" tugmasi to'g'ri
ishlaydi. Router state bularning uchalasini ham bermaydi.

- `Category.jsx` — har bir karta `<Link>` ichiga o'raladi
- `CatalogSection.jsx` — `activeCategory` uchun `useState` o'rniga
  `useSearchParams()`. Sidebar tugmalari lokal state emas, URL yozadi.
- `generationRef` eskirgan javob himoyasi **o'zgarmaydi** — u
  `activeCategory` ga tayanadi, u esa endi URL dan hosil bo'ladi

Yaroqsiz qiymat (`?category=abc`) → `null`, ya'ni "Hammasi". Backend ham
raqam bo'lmagan qiymatni e'tiborsiz qoldiradi, shuning uchun ikki tomon
bir xil ishlaydi.

## Qaror 2 — detal sahifasi

**Yo'l:** `/products/:id`. Egasiz `/products-detail` o'chiriladi — unga
hech narsa havola qilmaydi.

**Endpoint:** `endpoints.js` ga `fetchProduct(id)` qo'shiladi.

**Maydonlar xaritasi:**

| Dizayn elementi | Manba |
|---|---|
| "О товаре" sarlavhasi | yangi kalit `detailTitle` |
| "МОДЕЛЬ:" yorlig'i | yangi kalit `detailModel` |
| model qiymati | `code` |
| `.name` | `pickLocale(…, 'name')` |
| `.professional` nishoni | `pickLocale(…, 'tizer')` — bo'sh bo'lsa yashiriladi |
| `.description` | `pickLocale(…, 'description')` |
| rasm | `images[]`, bo'lmasa `image` |

`.professional` nishoni haqida: backendda unga mos maydon yo'q.
`tizer` — mavjud yagona qisqa lokalizatsiyalangan matn. Backend uni
"katalog kartasi uchun" deb izohlaydi, shuning uchun bu yerda ishlatish
biroz cho'zilgan qaror — lekin yangi maydon qo'shish backend deployini
talab qiladi, foydasi esa kichik. Bo'sh bo'lganda nishon butunlay
chizilmaydi, shunda noto'g'ri ishlatish ko'zga tashlanmaydi.

**Galereya:** asosiy rasm + miniatyura tasmasi. `activeIndex` state,
miniatyurani bosish asosiy rasmni almashtiradi.

Rasmlar ro'yxati aniq shu tartibda hosil qilinadi:

1. `images[]` bo'sh emas → o'shani ishlatamiz (backend `order, id` bo'yicha
   saralab beradi, frontend qayta saralamaydi)
2. `images[]` bo'sh, lekin `image` bor → bitta elementli ro'yxat
3. ikkalasi ham bo'sh → bo'sh ro'yxat

Natijadagi uzunlikka qarab:

- 0 ta rasm → `<img>` o'rniga mavjud `CategoryImage` plashkasi
- 1 ta rasm → asosiy rasm chiziladi, tasma chizilmaydi
- 2+ rasm → asosiy rasm + tasma

Eslatma: `Product.image` backendda galereyaning birinchi rasmiga signal
orqali sinxron saqlanadi, ya'ni 1-holatda `image` allaqachon `images[0]`
ga teng. Shuning uchun `image` faqat fallback, qo'shimcha element emas —
aks holda birinchi rasm ikki marta ko'rinardi.

**Holatlar:** yuklanish skeletoni, xato (`stateError`), va yaroqsiz `id`
uchun 404 (`detailNotFound`).

`useApi` hozir 404 ni oddiy xato sifatida beradi. Detal sahifasida "bunday
mahsulot yo'q" va "server yiqildi" bir-biridan farq qilishi kerak,
shuning uchun `client.js` dagi `request` xatoga `status` maydonini
qo'shadi. Bu mavjud chaqiruvchilarni buzmaydi — ular `status` ni
o'qimaydi.

## Qaror 3 — i18n

Yangi kalitlar to'rtala faylga qo'shiladi: `detailTitle`, `detailModel`,
`detailNotFound`.

`locales.test.js` to'rtala faylda bir xil kalitlar to'plamini va bo'sh
bo'lmagan qiymatlarni talab qiladi — shuning uchun to'rttasi ham bir
commitda to'ldiriladi.

## Testlar

**`ProductDetail.test.jsx` (yangi)**

- `code`, `name`, `tizer`, `description` joriy tilda chiziladi
- tarjima bo'sh bo'lsa ruschaga tushadi (`pickLocale` xulqi)
- `tizer` bo'sh bo'lsa nishon **chizilmaydi**
- galereya: miniatyura bosilganda asosiy rasm almashadi
- 0 rasm → `<img>` emas, plashka
- yuklanish / xato / 404 holatlari

**`Category.test.jsx` (qo'shimcha)**

- har bir karta `/products?category=<id>` ga havola qiladi

**`CatalogSection.test.jsx` (qo'shimcha)**

- boshlang'ich `?category=2` URL i o'sha kategoriya bilan so'rov yuboradi
- sidebar tugmasi URL ni yangilaydi
- mahsulot kartasi `/products/<id>` ga havola qiladi

## Qabul qilish mezonlari

1. `npm test` — 0 yiqilish
2. `npm run lint` — toza
3. Bosh sahifada kategoriya kartasi bosilsa, katalog o'sha kategoriya
   bilan filtrlangan holda ochiladi va URL da `?category=<id>` turadi
4. Katalogdagi mahsulot kartasi bosilsa, `/products/<id>` ochiladi va
   ma'lumot APIdan keladi
5. Til almashtirilganda detal sahifasidagi matnlar ham almashadi
6. `coverage.test.jsx` — `ProductDetail.jsx` da qattiq yozilgan ruscha
   matn qolmagan
