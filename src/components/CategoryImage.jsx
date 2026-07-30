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
