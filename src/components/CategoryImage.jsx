// Admin rasm yuklamagan bo'lsa `image` null keladi. Bunda <img> chizmaymiz —
// aks holda brauzer buzuq rasm ikonkasini ko'rsatadi. O'rniga nomning
// birinchi harfi bilan neytral plashka.
//
// `className` va `testIdPrefix` ixtiyoriy: standart qiymatlar hozirgi
// Category ko'rinishini saqlaydi, shuning uchun Category.jsx hech narsa
// uzatmasa ham eski holatidek ishlayveradi. Task 7 mahsulot kartalarida
// shu komponentni qayta ishlatganda o'z className/testIdPrefix qiymatini
// beradi — aks holda har bir mahsulot kartasi "category-" degan yolg'on
// testid va category'ga xos SCSS klassini meros qilib olar edi.
export default function CategoryImage({
  src,
  alt,
  id,
  className = 'category-card__placeholder',
  testIdPrefix = 'category-placeholder',
}) {
  if (!src) {
    return (
      <div className={className} data-testid={`${testIdPrefix}-${id}`}>
        <span>{(alt || '?').trim().charAt(0).toUpperCase()}</span>
      </div>
    )
  }
  return <img src={src} alt={alt} loading="lazy" />
}
