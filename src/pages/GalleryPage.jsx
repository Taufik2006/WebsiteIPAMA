import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import BotanicalCornerDecorations from '../components/BotanicalCornerDecorations.jsx'
import PageContent from '../components/PageContent.jsx'
import usePublishedPage from '../hooks/usePublishedPage.js'
import ImageWithSkeleton from '../components/media/ImageWithSkeleton.jsx'
import RoughUnderline from '../components/RoughUnderline.jsx'
import heroImage from '../assets/documentation/dies-natalis/dies-natalis-172744.webp'
import { galleryAlbums } from '../data/galleryData.js'
import './GalleryPage.css'

function SectionMarker({ number, label }) {
  return (
    <p className="gallery-marker">
      <span>{number}</span>
      <span className="gallery-marker__rule" aria-hidden="true" />
      <span>{label}</span>
    </p>
  )
}

function GalleryAlbumCard({ album, index, reduceMotion }) {
  return (
    <motion.article
      className="gallery-album-card"
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.42,
        delay: reduceMotion ? 0 : Math.min(index * 0.055, 0.3),
        ease: [0.2, 0.65, 0.25, 1],
      }}
      whileHover={reduceMotion ? undefined : { y: -5 }}
    >
      <Link
        aria-label={`Buka album ${album.title}, ${album.photos.length} foto`}
        className="gallery-album-card__link"
        to={`/galeri/${album.slug}`}
      >
        <ImageWithSkeleton
          alt={`Album dokumentasi ${album.title}`}
          className="gallery-album-card__image"
          decoding="async"
          loading="lazy"
          src={album.coverImage}
          imageStyle={{ objectPosition: album.coverPosition }}
          frameClassName="gallery-album-card__frame"
        />
        <span aria-hidden="true" className="gallery-album-card__shade" />
        <span className="gallery-album-card__details">
          <span className="gallery-album-card__title">{album.title}</span>
          <span className="gallery-album-card__meta">
            <span>{album.photos.length} foto</span>
            <span aria-hidden="true" className="gallery-album-card__arrow">
              ↗
            </span>
          </span>
        </span>
      </Link>
    </motion.article>
  )
}

function GalleryPage() {
  const { page: cmsPage } = usePublishedPage('galeri')
  const reduceMotion = useReducedMotion()
  const totalPhotos = galleryAlbums.reduce(
    (total, album) => total + album.photos.length,
    0,
  )

  return (
    <div className="gallery-page">
      <section aria-labelledby="gallery-hero-title" className="gallery-hero">
        <motion.div
          animate={reduceMotion ? undefined : { scale: 1 }}
          initial={reduceMotion ? false : { scale: 1.04 }}
          style={{ position: 'absolute', inset: 0, zIndex: -2 }}
          transition={{
            duration: reduceMotion ? 0 : 1.1,
            ease: [0.2, 0.65, 0.25, 1],
          }}
        >
          <ImageWithSkeleton
            alt="Anggota IPAMA mengikuti acara Dies Natalis ke-4."
            className="gallery-hero__image ipama-hero-pan-mobile"
            decoding="async"
            fetchPriority="high"
            loading="eager"
            src={heroImage}
            frameClassName="image-loading-frame--fill"
          />
        </motion.div>
        <div aria-hidden="true" className="gallery-hero__shade" />
        <div aria-hidden="true" className="gallery-hero__contours" />

        <div className="gallery-container gallery-hero__inner">
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="gallery-hero__copy"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            transition={{
              duration: reduceMotion ? 0 : 0.7,
              delay: reduceMotion ? 0 : 0.08,
              ease: [0.2, 0.65, 0.25, 1],
            }}
          >
            <h1 id="gallery-hero-title">
              {cmsPage?.title || (
                <>
                  Galeri Kegiatan
                  <span>IPAMA</span>
                </>
              )}
            </h1>
            <p className="gallery-hero__description">
              {cmsPage?.description || 'Jelajahi dokumentasi kegiatan IPAMA.'}
            </p>
          </motion.div>
        </div>
      </section>

      <section
        aria-labelledby="gallery-albums-title"
        className="gallery-stories botanical-corner-surface"
      >
        <BotanicalCornerDecorations />
        <div className="gallery-container">
          <div className="gallery-stories__heading">
            <div>
              <SectionMarker number="01" label="ALBUM DOKUMENTASI" />
              <h2 id="gallery-albums-title">Album Kegiatan</h2>
            </div>
            <div className="gallery-stories__summary">
              <PageContent
                page={cmsPage}
                fallback={
                  <p>
                    Pilih album untuk melihat{' '}
                    <RoughUnderline duration={720} variant={1}>
                      foto kegiatan
                    </RoughUnderline>.
                  </p>
                }
              />
              <span>
                {galleryAlbums.length} album
                <span aria-hidden="true"> / </span>
                {totalPhotos} foto
              </span>
            </div>
          </div>

          <div className="gallery-album-grid">
            {galleryAlbums.map((album, index) => (
              <GalleryAlbumCard
                album={album}
                index={index}
                key={album.slug}
                reduceMotion={reduceMotion}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default GalleryPage
