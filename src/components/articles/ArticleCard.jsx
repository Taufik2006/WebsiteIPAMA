import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import ImageWithSkeleton from '../media/ImageWithSkeleton.jsx'
import './ArticleCard.css'

function ArticleCard({ article, index = 0 }) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.article
      animate={{ opacity: 1, y: 0 }}
      className="article-card"
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      transition={{
        duration: reduceMotion ? 0 : 0.42,
        delay: reduceMotion ? 0 : Math.min(index * 0.05, 0.2),
        ease: [0.2, 0.65, 0.25, 1],
      }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
    >
      <Link className="article-card__link" to={`/artikel/${article.slug}`}>
        <span className="article-card__media">
          <ImageWithSkeleton
            alt={article.imageAlt}
            className="article-card__image"
            decoding="async"
            loading="lazy"
            src={article.image}
            frameClassName="image-loading-frame--fill"
          />
          <span aria-hidden="true" className="article-card__arrow">
            ↗
          </span>
        </span>
        <span className="article-card__content">
          <span className="article-card__meta">
            <span>{article.category}</span>
            {article.isSample && <span>ARTIKEL CONTOH</span>}
          </span>
          {article.isIllustration && (
            <span className="article-card__illustration-note">
              Foto ilustrasi
            </span>
          )}
          <span className="article-card__title">{article.title}</span>
          <span className="article-card__excerpt">{article.excerpt}</span>
          <span className="article-card__read-more">Baca artikel <span aria-hidden="true">→</span></span>
        </span>
      </Link>
    </motion.article>
  )
}

export default ArticleCard
