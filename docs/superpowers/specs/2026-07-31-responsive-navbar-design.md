# kebo-front — navbarni responsive qilish

**Sana:** 2026-07-31
**Holat:** tasdiqlangan
**Repo:** `mirabdu11a/kebo-front`

## Maqsad

Navbar hozir hech qanday breakpointga ega emas. 768px va undan pastda menyu
havolalari qisqarib ketadi, telefonda sayt yaroqsiz ko'rinadi. Bu ish
navbarni telefon va planshetga moslaydi.

## Kontekst

Bu muammo API integratsiyasi ishidan **oldin ham bor edi** — u faqat
o'shanda aniqlandi. Yakuniy branch reviewi bitta muhim kuzatuvni qo'shdi:
**muammo o'zbekchada battar**, chunki `Kompaniya haqida` ruscha
`О компании` dan sezilarli uzun, `Bosh sahifa` esa `Главная` dan. Ya'ni
sayt aynan mahalliy bozor tilida eng yomon ko'rinadi.

Hozirgi holat:

- `.Navbar` SCSS blokida **birorta `@media` yo'q**
- `.nav-body` — `display: flex; justify-content: space-between`, o'ralmaydi
- Ichida: logo + 4 ta havola (40px oraliq, 18px shrift) + til dropdowni +
  telefon tugmasi
- 375px da to'rtta o'zbekcha havola ~380px joy talab qiladi — oraliqlarni
  nolga tushirganda ham sig'maydi

Saytning qolgan qismi responsive: `src/App.scss` da 7 ta `@media` bloki bor,
`992px` va `576px` eng ko'p ishlatilgan (loyiha Bootstrap import qiladi,
bular uning `lg` va `sm` nuqtalari).

## Qamrov

### Kiradi

- 992px dan pastda menyu havolalarini hamburger tugmasi ostiga yig'ish
- 576px dan pastda telefon raqami matnini yashirish (ikonka qoladi)
- Ikkala dropdown (til va menyu) uchun umumiy yopilish mantig'ini hookka
  ajratish

### Kirmaydi

- Navbardan tashqari hech narsa. Boshqa komponentlarning responsive holati
  bu ishning qamrovida emas.
- Til almashtirgichni alohida `LanguageSwitcher.jsx` komponentiga ajratish.
  Yakuniy reviewda kechiktirilgan topilma sifatida qayd etilgan; hook
  ajratish uni qisman yengillashtiradi, lekin to'liq ajratish alohida ish.
- Telefonda to'liq ekranli menyu overlayi — pastdagi qarorga qarang.

## Breakpointlar

| En | Ko'rinish |
|---|---|
| ≥992px | Hozirgidek: logo, 4 havola, til, telefon — bir qatorda |
| <992px | Havolalar ☰ ostida; logo, til, telefon, ☰ bir qatorda |
| <576px | Telefon raqami matni yashiriladi, ikonka va `tel:` havolasi qoladi |

Telefon raqami `+998 97 755 99 69` 576px dan pastda yolg'iz ~150px egallaydi.
Ikonka bosilganda `tel:` havolasi baribir ishlaydi, shuning uchun matnni
yashirish funksiyani buzmaydi.

## Menyu paneli

**Dropdown, to'liq ekranli overlay emas.**

Sabab: til dropdowni allaqachon shu naqshda ishlaydi (`.language__menu`,
`position: absolute`, tashqariga bosish va `Escape` bilan yopiladi).
Ikkinchi xil naqsh qo'shish izchillikni buzadi va `document.body.style.overflow`
bilan scroll lock kabi qo'shimcha murakkablik keltiradi — u esa navbardagi
global `overflow` sozlamalari bilan to'qnashishi mumkin (o'sha global
`* { overflow-x: hidden }` reseti bir marta til dropdownini ko'rinmas qilib
qo'ygan edi).

Yopilish shartlari til dropdowni bilan bir xil:

- menyu havolasi bosilganda
- panel tashqarisiga bosilganda
- `Escape` bosilganda

Ikkala dropdown bir vaqtda ochiq bo'lmasligi kerak: birini ochish
ikkinchisini yopadi.

## Kod tuzilishi

`Navbar.jsx` da hozir til dropdowni uchun `useEffect` bor — `mousedown` va
`keydown` tinglovchilarini qo'shadi, yopilganda va unmount da olib tashlaydi.
Hamburgerga ham aynan shu kerak.

Ikkita deyarli bir xil effektni yozish o'rniga **`useDismissable` hooki**
ajratiladi:

```js
// src/hooks/useDismissable.js
export function useDismissable(open, onClose) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose()
    }
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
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

`onClose` `useCallback` bilan barqarorlashtirilishi kerak, aks holda har
renderda effekt qayta ishga tushadi.

Bu yakuniy reviewdagi "til vidjeti alohida komponentga arziydi" topilmasini
to'liq yopmaydi, lekin `Navbar` endi ikkita bir xil effektni takrorlamaydi.

## Kirish imkoniyati

Hamburger tugmasi:

- `aria-label` — tarjima qilingan matn, yangi kalit `navMenuToggle`
  (ru: `Меню`, uz: `Menyu`, en: `Menu`, zh: `菜单`)
- `aria-expanded` — ochiq/yopiq holatni aks ettiradi
- `aria-controls` — panel `id` siga ishora qiladi

Panel `<ul>` bo'lib qoladi (hozirgi `.nav-links` markupi), qo'shimcha ARIA
rol qo'shilmaydi — bu navigatsiya ro'yxati, `listbox` emas.

## Testlar

Vitest `jsdom` da CSS media query **ishlamaydi** — `@media` qoidalarini test
bilan qoplab bo'lmaydi. Shuning uchun testlar hamburgerning **xulqini**
qoplaydi, ko'rinishini emas:

1. ☰ bosilganda menyu ochiladi va to'rtta havola ko'rinadi
2. havola bosilganda menyu yopiladi
3. tashqariga bosilganda yopiladi
4. `Escape` bosilganda yopiladi
5. `aria-expanded` ochiq/yopiq holatda to'g'ri qiymat oladi
6. til dropdowni ochilganda menyu yopiladi (va aksincha)

Mavjud 54 testning birortasi ham buzilmasligi kerak. `Navbar.test.jsx` dagi
beshta test `getByRole` bilan ishlaydi va ular ≥992px ko'rinishini emas,
DOM ni tekshiradi — hamburger markupi qo'shilishi ularga tegmasligi kerak,
lekin tekshirilsin.

Vizual tomoni brauzerda **375px, 768px, 1200px** da qo'lda tekshiriladi.

## Tekshirish

Ish tugadi deyish uchun:

1. `npm test` — 54 + yangi testlar, xatosiz
2. `npm run build` — xatosiz
3. `locales.test.js` — `navMenuToggle` to'rt tilda ham bor (62 → 63 kalit)
4. Brauzerda, `npm run dev`:
   - **1200px** — navbar hozirgidek, hamburger ko'rinmaydi
   - **768px** — havolalar ☰ ostida, til va telefon joyida, panel ochiladi
   - **375px** — telefon raqami matni yo'q, ikonka bor; ☰ ishlaydi; panel
     havolalari to'liq ko'rinadi, qisqarmaydi
   - to'rt tilda ham, ayniqsa **o'zbekchada** — eng uzun matnlar shunda
   - til dropdowni va menyu bir vaqtda ochilmaydi

## Ochiq savollar

Yo'q.
