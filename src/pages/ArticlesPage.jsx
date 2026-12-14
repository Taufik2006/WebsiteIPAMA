import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import BotanicalCornerDecorations from '../components/BotanicalCornerDecorations.jsx'
import ArticleCard from '../components/articles/ArticleCard.jsx'
import RoughUnderline from '../components/RoughUnderline.jsx'
import ImageWithSkeleton from '../components/media/ImageWithSkeleton.jsx'
import {
  articleMatchesCategory,
} from '../data/articlesData.js'
import usePublishedArticles from '../hooks/usePublishedArticles.js'
import heroImage from '../assets/documentation/pradiklat/pradiklat-classroom.webp'
import './ArticlesPage.css'

function ArticlesPage() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const reduceMotion = useReducedMotion()
  const {
    articles,
    categories,
    loading,
    error: articlesError,
  } = usePublishedArticles()
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('id')
  const currentFeaturedArticle = loading
    ? null
    : articles.find((article) => article.isFeatured) ?? null

  const filteredArticles = useMemo(
    () =>
      articles.filter((article) => {
        const matchesCategory = articleMatchesCategory(article, activeCategory)
        const searchableText = [
          article.title,
          article.category,
          article.excerpt,
          ...article.keywords,
        ]
          .join(' ')
          .toLocaleLowerCase('id')

        return matchesCategory && (!normalizedQuery || searchableText.includes(normalizedQuery))
      }),
    [activeCategory, articles, normalizedQuery],
  )

  const showFeatured =
    activeCategory === 'all' &&
    normalizedQuery.length === 0 &&
    currentFeaturedArticle
  const visibleArticles = showFeatured
    ? filteredArticles.filter(
        (article) => article.slug !== currentFeaturedArticle.slug,
      )
    : filteredArticles

  return (
    <div className="articles-page">
      <section aria-labelledby="articles-page-title" className="articles-hero">
        <div className="articles-container articles-hero__inner">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="articles-hero__copy"
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.2, 0.65, 0.25, 1] }}
          >
            <h1 id="articles-page-title">
              Artikel dan
              <br />
              <em>Wawasan IPAMA</em>
            </h1>
            <p className="articles-hero__description">
              Gagasan, pengetahuan, dan kepedulian tentang alam bebas dari
              sudut pandang kepecintaalaman.
            </p>
            <a
              className="articles-hero__link ui-button ui-button--glass-dark ui-button--compact"
              href="#arsip-artikel"
            >
              Jelajahi artikel <span aria-hidden="true">↓</span>
            </a>
          </motion.div>

          <motion.figure
            animate={{ opacity: 1, clipPath: 'inset(0 0 0 0)' }}
            className="articles-hero__visual"
            initial={
              reduceMotion
                ? false
                : { opacity: 0, clipPath: 'inset(0 0 0 12%)' }
            }
            transition={{ duration: reduceMotion ? 0 : 0.85, delay: reduceMotion ? 0 : 0.1 }}
          >
            <ImageWithSkeleton
              alt="Peserta PRADIKLATSAR IPAMA mengikuti pembekalan di ruang kelas."
              className="articles-hero__image ipama-hero-pan-mobile"
              decoding="async"
              fetchPriority="high"
              src={heroImage}
              loading="eager"
              frameClassName="image-loading-frame--fill"
            />
          </motion.figure>
        </div>
        <svg
          aria-hidden="true"
          className="articles-hero__topography"
          fill="none"
          viewBox="0 0 640 640"
        >
          <g stroke="currentColor" strokeWidth="1">
            <path d="M321 18c-100 0-177 46-205 119-25 66-4 101-64 143-54 38-41 111 19 139 55 26 81 6 115 56 39 57 108 104 204 91 89-12 106-54 162-65 57-12 88-56 70-111-17-52-74-58-73-111 2-82-47-145-119-171-37-13-67-18-109-18Z" />
            <path d="M320 49c-83 0-147 37-170 99-21 56-3 87-54 123-46 33-35 95 16 119 47 22 70 5 99 48 34 49 92 89 175 78 76-10 91-46 139-56 49-10 75-48 60-95-15-45-64-50-63-96 2-71-40-125-102-147-32-12-58-16-100-16Z" />
            <path d="M319 82c-65 0-115 29-134 78-16 44-2 68-43 97-36 26-28 75 13 94 37 17 55 4 78 38 27 39 73 70 138 61 60-8 72-36 110-44 39-8 59-38 47-75-12-35-50-39-49-75 1-56-32-98-80-116-25-9-46-13-80-13Z" />
            <path d="M318 116c-47 0-83 21-97 57-12 32-2 50-31 70-26 19-20 54 9 68 27 12 40 3 57 28 20 28 53 51 100 44 43-6 52-26 80-32 28-6 43-28 34-54-9-25-36-28-36-54 1-40-23-71-58-84-18-7-33-9-58-9Z" />
          </g>
        </svg>
      </section>

      {showFeatured && (
        <motion.section
          aria-labelledby="articles-featured-title"
          className="articles-featured botanical-corner-surface"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.2, 0.65, 0.25, 1] }}
        >
          <BotanicalCornerDecorations />
          <div className="articles-container articles-featured__inner">
            <Link
              aria-label={`Baca artikel pilihan: ${currentFeaturedArticle.title}`}
              className="articles-featured__image-link"
              to={`/artikel/${currentFeaturedArticle.slug}`}
            >
              <span className="articles-featured__image-wrap">
                <ImageWithSkeleton
                  alt={currentFeaturedArticle.imageAlt}
                  className="articles-featured__image"
                  decoding="async"
                  loading="lazy"
                  src={currentFeaturedArticle.image}
                  frameClassName="image-loading-frame--fill"
                />
              </span>
            </Link>

            <div className="articles-featured__copy">
              <p className="articles-kicker">
                <span>01</span>
                <span aria-hidden="true" className="articles-kicker__line" />
                <span>ARTIKEL PILIHAN</span>
              </p>
              <p className="articles-featured__category">{currentFeaturedArticle.category}</p>
              <h2 id="articles-featured-title">{currentFeaturedArticle.title}</h2>
              {currentFeaturedArticle.isIllustration && (
                <p className="articles-featured__illustration-note">
                  Foto ilustrasi
                </p>
              )}
              <p className="articles-featured__excerpt">{currentFeaturedArticle.excerpt}</p>
              <p className="articles-featured__notice">
                Wawasan umum · Foto sampul: {currentFeaturedArticle.imageCredit}.
              </p>
              <Link
                className="articles-text-link ui-button ui-button--glass-surface ui-button--compact"
                to={`/artikel/${currentFeaturedArticle.slug}`}
              >
                Baca artikel <span aria-hidden="true">↗</span>
              </Link>
              {currentFeaturedArticle.imageCreditUrl ? (
                <a
                  className="articles-featured__credit"
                  href={currentFeaturedArticle.imageCreditUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  {currentFeaturedArticle.imageCredit}
                </a>
              ) : (
                <span className="articles-featured__credit">
                  {currentFeaturedArticle.imageCredit}
                </span>
              )}
            </div>
          </div>
        </motion.section>
      )}

      <section
        aria-labelledby="articles-archive-title"
        className="articles-archive nature-texture nature-texture--paper-grain botanical-corner-surface"
        id="arsip-artikel"
      >
        <BotanicalCornerDecorations />
        <div className="articles-container">
          <div className="articles-archive__heading">
            <div>
              <p className="articles-kicker">
                <span>02</span>
                <span aria-hidden="true" className="articles-kicker__line" />
                <span>ARSIP BACAAN</span>
              </p>
              <h2 id="articles-archive-title">
                Daftar Artikel
              </h2>
            </div>
            <p className="articles-archive__intro">
              Pilih kategori atau <RoughUnderline duration={640}>cari berdasarkan judul</RoughUnderline>,
              {' '}ringkasan, dan kata kunci.
            </p>
          </div>

          {loading ? (
            <p aria-live="polite" className="articles-results">
              Memuat artikel…
            </p>
          ) : (
            <>
              {articlesError && (
                <p className="articles-archive__intro" role="status">
                  Artikel CMS tidak dapat dimuat saat ini. Menampilkan arsip
                  artikel lokal yang tersedia.
                </p>
              )}

              <div className="articles-toolbar">
                <div
                  aria-label="Filter artikel berdasarkan kategori"
                  className="articles-filters"
                  role="group"
                >
                  {categories.map((category) => {
                    const count =
                      category.id === 'all'
                        ? articles.length
                        : articles.filter((article) =>
                            articleMatchesCategory(article, category.id),
                          ).length

                    return (
                      <button
                        aria-pressed={activeCategory === category.id}
                        className={`articles-filter ui-button ui-button--filter ui-button--glass-surface${activeCategory === category.id ? ' is-active' : ''}`}
                        key={category.id}
                        onClick={() => setActiveCategory(category.id)}
                        type="button"
                      >
                        {category.label}
                        <span>{String(count).padStart(2, '0')}</span>
                      </button>
                    )
                  })}
                </div>

                <label className="articles-search">
                  <span aria-hidden="true" className="articles-search__icon">⌕</span>
                  <span className="visually-hidden">Cari artikel</span>
                  <input
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Cari artikel..."
                    type="search"
                    value={searchQuery}
                  />
                  {searchQuery && (
                    <button
                      aria-label="Hapus pencarian"
                      className="articles-search__clear"
                      onClick={() => setSearchQuery('')}
                      type="button"
                    >
                      ×
                    </button>
                  )}
                </label>
              </div>

              <p aria-live="polite" className="articles-results">
                Menampilkan <strong>{visibleArticles.length}</strong> artikel
                {normalizedQuery && <> untuk “{searchQuery.trim()}”</>}
              </p>

              {visibleArticles.length > 0 ? (
                <div className={`articles-grid articles-grid--${visibleArticles.length}`}>
                  {visibleArticles.map((article, index) => (
                    <ArticleCard article={article} index={index} key={article.id} />
                  ))}
                </div>
              ) : (
                <div className="articles-empty">
                  <span aria-hidden="true" className="articles-empty__number">00</span>
                  <div>
                    <p className="articles-kicker">
                      <span>ARSIP</span>
                      <span aria-hidden="true" className="articles-kicker__line" />
                      <span>BELUM DITEMUKAN</span>
                    </p>
                    <h3>Belum ada artikel yang cocok.</h3>
                    <p>
                      Coba kata kunci lain atau tampilkan kembali seluruh artikel
                      yang tersedia.
                    </p>
                    <button
                      className="articles-empty__reset ui-button ui-button--glass-surface ui-button--compact"
                      onClick={() => {
                        setActiveCategory('all')
                        setSearchQuery('')
                      }}
                      type="button"
                    >
                      Tampilkan semua artikel <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  )
}

export default ArticlesPage
