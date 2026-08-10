# Mahsulot detali — merge'dan keyingi ishlar va qoldirilgan topilmalar

**Sana:** 2026-08-11
**Branch:** `feat/product-detail-api` (12 commit, `5776981..8eb81aa`)
**Reja:** `2026-08-10-product-detail-api.md`

Yakuniy branch reviewi "merge'ga tayyor" dedi va to'rtta topilma o'sha yerda
tuzatildi. Bu hujjat **tuzatilmagan**, ataylab keyinga qoldirilgan
narsalarni qayd etadi — aks holda ular hech kim o'qimaydigan review
matnida qolib ketardi.

## 1. Merge'dan keyin darhol — yagona qolgan noma'lumlik

Productionda hozir mahsulot yo'q (`GET /api/product/` → `{"count": 0}`).
Ya'ni bu branchning asosiy funksiyasi **hech qachon haqiqiy ma'lumot bilan
ishlamagan**. Testlar spetsifikatsiya va'da qilgan shakldagi fixturalar
bilan o'tadi, xolos.

- [ ] Admin panelga **kamida bitta mahsulot, 2+ galereya rasmi bilan**
      kiritish
- [ ] Rejadagi qo'lda tekshirish ro'yxatini yurish
      (`2026-08-10-product-detail-api.md`, "Yakuniy tekshiruv")
- [ ] **Buni bugunoq qilish mumkin, kontentsiz ham:**
      `/products/999999` ochilsa "Товар не найден." chiqishi kerak
      (500 emas). Bu `client.js` dagi `status` dan `useApi` orqali
      `ProductDetail` ning 404 shoxobchasigacha butun zanjirni tekshiradi.

## 2. Qoldirilgan topilmalar (bloklamaydi)

Reviewer triaji: quyidagilar merge'ni to'smaydi, lekin yo'qolmasligi kerak.

| # | Nima | Qayerda |
|---|---|---|
| 1 | `?category=0` regexdan o'tadi, keyin falsy deb o'qiladi → filtrsiz ro'yxat, lekin **hech qaysi tugma yonmaydi**. Django ID'lari 1 dan boshlangani uchun faqat qo'lda yozilgan URL orqali. | `CatalogSection.jsx:29,44` |
| 2 | Galereya miniatyuralarining accessible nomi bir xil (mahsulot nomi) va aktiv holat faqat vizual. Skrinrider "Клей, button" ni uch marta eshitadi. `aria-label` + `aria-pressed` kerak. | `ProductGallery.jsx:58-69` |
| 3 | `fetchProduct` da `id` kodlanmasdan URL'ga qo'yiladi. Ekspluatatsiya qilinmaydi (same-origin GET), lekin yasalgan havola ixtiyoriy same-origin so'rovni qo'zg'atadi. `encodeURIComponent(id)` yopadi. | `endpoints.js:306` |
| 4 | `CategoryImage` ning 4-chaqiruv joyi unga qattiq yozilgan `src=""` uzatadi — `<img>` shoxobchasi o'sha joyda o'lik kod. `MediaPlaceholder` ni ajratish kerak. | `ProductGallery.jsx:26-32` |
| 5 | `setSearchParams({})` barcha query parametrlarni o'chiradi, faqat `category` ni emas. Bugun zararsiz, lekin URL'ga pagination/sort qo'shilishi bilan tuzoq. | `CatalogSection.jsx:34` |
| 6 | `safeIndex` izohi `key` o'zi imkonsiz qilgan holatni tasvirlaydi. Himoyaning o'zi bepul, izoh noto'g'ri. | `ProductGallery.jsx:36-43` |
| 7 | Sarlavha ierarxiyasi: `h2` → `h4` → `h4`, `h3` tashlab ketilgan; mahsulot nomi sahifaning asosiy sarlavhasi emas. Statik sahifadan meros, lekin endi har mahsulotning o'z URL'i bor — SEO uchun ahamiyati oshdi. | `ProductDetail.jsx:55,78,79` |
| 8 | `.ProductCard` da `<button>` uchun mo'ljallangan reset qoidalari qolgan (`border`, `background`, `font-family`). `<a>` da behuda. | `App.scss:1572-1578` |
| 9 | **Branchdan oldin ham bor edi:** `src/components/ScrollToTop,jsx` (nuqta o'rniga vergul) haqiqiy `ScrollToTop.jsx` yonida git'da turibdi. | — |

## 3. Reja nuqsonlari — keyingi safar uchun

Ijro davomida rejaning o'zida beshta nuqson topildi. Ikkitasi darhol
tuzatildi (poyga holatidagi test; to'g'ri va noto'g'ri implementatsiyada
bir xil o'tadigan test). Qolgan uchtasi — takrorlanmasligi kerak
bo'lganlar:

**P1 — reja `App.jsx` marshrutini o'zgartiradi, lekin uni tekshiradigan
test buyurmaydi.** `ProductDetail.test.jsx` o'zining `<Routes>` ini e'lon
qiladi, shuning uchun rejaning testlari `App.jsx:27` da `/product/:id`
yozilgan bo'lsa ham bir xil o'tardi. 7- va 9-tasklardagi har bir havola
o'sha bitta qatorga bog'liq. Empirik tekshirildi — to'g'ri — lekin buni
reja emas, review aniqladi.

**P2 — 6-taskning interfeys ta'rifi `activeIndex` state'ini e'lon qiladi,
lekin uning qayta o'rnatilish semantikasini emas.** Bitta qo'shimcha
jumla ("`productId` o'zgarganda 0 ga qaytadi") butun boshli review
topilmasi, override, fix round va auditni ortiqcha qilardi. Komponent
chegarasidan o'tuvchi state'ning **umri** — interfeysning bir qismi.

**P3 — na spetsifikatsiya, na reja `?category=0` ni ko'rib chiqmagan.**
Ikkalasi ham `abc` va `-1` ni sanaydi. `0` esa regexdan o'tadi va keyin
tegilmagan `activeCategory ? … : {}` tekshiruvida falsy bo'lib qoladi.
Ikkala yarim alohida to'g'ri, kompozitsiyasi noto'g'ri.

**Umumiy saboq:** ikkala P1 ham, P3 ham — *chok* (seam) nuqsonlari. Bitta
task doirasida ham, bitta review doirasida ham ko'rinmaydi, chunki ular
ikki komponent orasida yashaydi. Reja komponentlar orasidagi
shartnomalarni (URL formati, state umri, marshrut nomi) alohida
tekshiradigan test buyurishi kerak.

## 4. Keyingi tozalash uchun taklif

Integratsiya darajasidagi bitta test faylini qo'shish (`App`-level):
`<App/>` ni `MemoryRouter` ichida `/products/5` va `/products?category=1`
da render qilib, `fetchProduct('5')` va `fetchProducts({category: 1})`
chaqirilishini tasdiqlash. Bu P1 ni yopadi.

Diqqat: `Home` → `InfoNumbers.jsx` `IntersectionObserver` ni,
`ScrollToTop` esa `window.scrollTo` ni talab qiladi — ikkalasi ham
jsdom'da yo'q. `src/test/setup.js` ga ikkita bir qatorli stub kerak
bo'ladi, va ular kelajakdagi har qanday integratsiya testiga baribir
kerak.
