import '../../styles/skeleton.css'

function Skeleton({
  className = '',
  variant = 'block',
  style,
}) {
  return (
    <span
      aria-hidden="true"
      className={`ui-skeleton ui-skeleton--${variant} ${className}`.trim()}
      style={style}
    />
  )
}

export function PageLoadingSkeleton() {
  return (
    <section
      aria-label="Memuat halaman"
      className="page-loading-skeleton"
      role="status"
    >
      <div className="page-loading-skeleton__hero">
        <Skeleton className="page-loading-skeleton__eyebrow" variant="text" />
        <Skeleton className="page-loading-skeleton__title" variant="text" />
        <Skeleton className="page-loading-skeleton__title page-loading-skeleton__title--short" variant="text" />
        <Skeleton className="page-loading-skeleton__description" variant="text" />
        <Skeleton className="page-loading-skeleton__description page-loading-skeleton__description--short" variant="text" />
      </div>
      <div className="page-loading-skeleton__cards">
        {[0, 1, 2].map((item) => (
          <div className="page-loading-skeleton__card" key={item}>
            <Skeleton className="page-loading-skeleton__media" variant="block" />
            <Skeleton className="page-loading-skeleton__card-line" variant="text" />
            <Skeleton className="page-loading-skeleton__card-line page-loading-skeleton__card-line--short" variant="text" />
          </div>
        ))}
      </div>
      <span className="visually-hidden">Memuat halaman...</span>
    </section>
  )
}

export default Skeleton
