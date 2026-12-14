import { motion, useReducedMotion } from 'motion/react'
import { Link, useParams } from 'react-router-dom'
import BotanicalCornerDecorations from '../components/BotanicalCornerDecorations.jsx'
import ArticleCard from '../components/articles/ArticleCard.jsx'
import ImageWithSkeleton from '../components/media/ImageWithSkeleton.jsx'
import PageMetadata from '../components/seo/PageMetadata.jsx'
import usePublishedArticles from '../hooks/usePublishedArticles.js'
import './ArticleDetailPage.css'

function ArticleContent({ blocks }) {
  return blocks.map((block, index) => {
    if (block.type === 'heading') {
      return <h2 key={`${block.type}-${index}`}>{block.text}</h2>
    }

    if (block.type === 'list') {
      return (
        <ul key={`${block.type}-${index}`}>
          {block.items.map((item) => <li key={item}>{item}</li>)}
        </ul>
      )
    }

    return <p key={`${block.type}-${index}`}>{block.text}</p>
  })
}

function ArticleNotFound({ error }) {
  return (
    <section aria-labelledby="article-not-found-title" className="article-not-found botanical-corner-surface">
      <BotanicalCornerDecorations />
      <p className="article-detail__eyebrow">ARSIP ARTIKEL / 404</p>
      <h1 id="article-not-found-title">Artikel tidak ditemukan.</h1>
      <p>
        Tautan mungkin tidak tersedia atau artikelnya belum ada di arsip. Silakan
        kembali ke daftar artikel.
      </p>
      {error && (
        <p className="article-detail__notice" role="status">
          Artikel CMS tidak dapat dimuat saat ini. Silakan coba beberapa saat
          lagi.
        </p>
      )}
      <Link
        className="article-detail__back-link ui-button ui-button--glass-surface ui-button--compact"
        to="/artikel"
      >
        ← Kembali ke artikel
      </Link>
    </section>
  )
}

function ArticleDetailPage() {
  const { slug } = useParams()
  const { articles, loading, error } = usePublishedArticles()
  const article = articles.find((entry) => entry.slug === slug)
  const reduceMotion = useReducedMotion()

  if (loading) {
    return (
      <section
        aria-live="polite"
        className="article-not-found botanical-corner-surface"
      >
        <BotanicalCornerDecorations />
        <p className="article-detail__eyebrow">ARSIP ARTIKEL</p>
        <h1>Memuat artikel…</h1>
      </section>
    )
  }

  if (!article) return <ArticleNotFound error={error} />

  const relatedArticles = (article.relatedSlugs ?? [])
    .map((relatedSlug) => articles.find((entry) => entry.slug === relatedSlug))
    .filter(Boolean)
    .slice(0, 3)

  return (
    <div className="article-detail">
      {article.isCmsArticle && (
        <PageMetadata
          metadata={{
            title: article.seoTitle || `${article.title} | IPAMA`,
            description:
              article.seoDescription ||
              article.excerpt ||
              'Artikel dan wawasan dari Ikatan Pecinta Alam Gema.',
            type: 'article',
          }}
          pathname={`/artikel/${article.slug}`}
        />
      )}
      <div className="article-detail__container">
        <nav aria-label="Breadcrumb" className="article-detail__breadcrumb">
          <ol>
            <li><Link to="/">Beranda</Link></li>
            <li><Link to="/artikel">Artikel</Link></li>
            <li aria-current="page">{article.title}</li>
          </ol>
        </nav>

        <motion.header
          animate={{ opacity: 1, y: 0 }}
          className="article-detail__header botanical-corner-surface"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          transition={{ duration: reduceMotion ? 0 : 0.5 }}
        >
          <BotanicalCornerDecorations />
          <p className="article-detail__eyebrow">
            <span>{article.category}</span>
          </p>
          <h1>{article.title}</h1>
          <p className="article-detail__excerpt">{article.excerpt}</p>
          <p className="article-detail__notice">
            Artikel ini menyajikan wawasan umum. Informasi untuk kegiatan
            lapangan tetap perlu mengikuti arahan profesional dan peraturan
            setempat.
          </p>
        </motion.header>

        <motion.figure
          animate={{ opacity: 1, clipPath: 'inset(0 0 0 0)' }}
          className="article-detail__figure"
          initial={
            reduceMotion
              ? false
              : { opacity: 0, clipPath: 'inset(0 0 8% 0)' }
          }
          transition={{ duration: reduceMotion ? 0 : 0.65 }}
        >
          <ImageWithSkeleton
            alt={article.imageAlt}
            className="article-detail__image"
            decoding="async"
            fetchPriority="high"
            src={article.image}
            loading="eager"
            frameClassName="image-loading-frame--fill"
          />
          <figcaption>
            {article.isIllustration && (
              <span className="article-detail__illustration-note">
                Foto ilustrasi
              </span>
            )}
            <span>{article.imageAlt}</span>
            {article.imageCreditUrl ? (
              <a href={article.imageCreditUrl} rel="noreferrer" target="_blank">
                {article.imageCredit}
              </a>
            ) : (
              <span>{article.imageCredit}</span>
            )}
          </figcaption>
        </motion.figure>

        <div className="article-detail__reading-layout botanical-corner-surface">
          <BotanicalCornerDecorations />
          <aside className="article-detail__aside">
            <p className="article-detail__eyebrow">CATATAN EDITORIAL</p>
            <p>
              Artikel ini membahas pengetahuan umum. Ikuti arahan profesional
              serta peraturan setempat untuk kegiatan lapangan.
            </p>
            <Link
              className="ui-button ui-button--glass-surface ui-button--compact"
              to="/artikel"
            >
              ← Semua artikel
            </Link>
          </aside>
          <article className="article-detail__body">
            <ArticleContent blocks={article.content} />
          </article>
        </div>
      </div>

      {relatedArticles.length > 0 && (
        <section
          aria-labelledby="article-related-title"
          className="article-related botanical-corner-surface"
        >
          <BotanicalCornerDecorations />
          <div className="article-detail__container">
            <div className="article-related__heading">
              <div>
                <p className="article-detail__eyebrow">LANJUTKAN MEMBACA</p>
                <h2 id="article-related-title">Artikel Lainnya</h2>
              </div>
              <Link
                className="ui-button ui-button--glass-surface ui-button--compact"
                to="/artikel"
              >
                Lihat semua <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div className={`article-related__grid articles-grid--${relatedArticles.length}`}>
              {relatedArticles.map((relatedArticle, index) => (
                <ArticleCard
                  article={relatedArticle}
                  index={index}
                  key={relatedArticle.id}
                />
              ))}
            </div>
          </div>
        </section>
      )}
      {error && (
        <p className="article-detail__notice" role="status">
          Artikel CMS tidak dapat dimuat saat ini. Menampilkan arsip artikel
          lokal yang tersedia.
        </p>
      )}
    </div>
  )
}

export default ArticleDetailPage
