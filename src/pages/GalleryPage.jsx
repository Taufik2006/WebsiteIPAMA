import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'motion/react'
import ImageWithSkeleton from '../components/media/ImageWithSkeleton.jsx'
import heroImage from '../assets/documentation/dies-natalis/dies-natalis-audiens.webp'
import { galleryCategories, galleryEntries } from '../data/galleryData.js'
import './GalleryPage.css'

function SectionMarker({ number, label, light = false }) {
  return (
    <p className={`gallery-marker${light ? ' gallery-marker--light' : ''}`}>
      <span>{number}</span>
      <span className="gallery-marker__rule" aria-hidden="true" />
      <span>{label}</span>
    </p>
  )
}

function GalleryCard({ entry, index, reduceMotion, onOpen }) {
  return (
    <motion.article
      className="gallery-card"
      layout
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
      transition={{
        duration: reduceMotion ? 0 : 0.42,
        delay: reduceMotion ? 0 : Math.min(index * 0.045, 0.2),
        ease: [0.2, 0.65, 0.25, 1],
      }}
      whileHover={reduceMotion ? undefined : { y: -5 }}
    >
      <button
        aria-label={`${entry.title}. ${entry.description} Buka foto.`}
        className="gallery-card__open"
        onClick={(event) => onOpen(entry, event)}
        type="button"
      >
        <span className="gallery-card__media">
          <ImageWithSkeleton
            alt={entry.alt}
            className="gallery-card__image"
            decoding="async"
            loading="lazy"
            src={entry.image}
            frameClassName="image-loading-frame--fill"
          />
          <span aria-hidden="true" className="gallery-card__expand">
            ↗
          </span>
          <span className="gallery-card__caption">
            <span className="gallery-card__title">{entry.title}</span>
            <span className="gallery-card__description">
              {entry.description}
            </span>
          </span>
        </span>
      </button>
    </motion.article>
  )
}

function ArchiveArtwork() {
  return (
    <svg
      aria-hidden="true"
      className="gallery-video__art"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 1000 620"
    >
      <defs>
        <linearGradient id="archive-sky" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#557b68" />
          <stop offset="1" stopColor="#152f28" />
        </linearGradient>
        <linearGradient id="archive-hill" x1="0" x2="0.9" y1="0" y2="1">
          <stop offset="0" stopColor="#a5b99c" />
          <stop offset="1" stopColor="#385b45" />
        </linearGradient>
      </defs>
      <rect fill="url(#archive-sky)" height="620" width="1000" />
      <circle cx="756" cy="158" fill="#f4b923" opacity=".8" r="52" />
      <path
        d="M0 370 156 224l84 79 135-163 173 190 118-116 132 130 102-92 100 101v267H0Z"
        fill="#193b30"
        opacity=".78"
      />
      <path
        d="m0 434 165-119 131 103 151-173 145 171 122-92 133 119 153-104v281H0Z"
        fill="url(#archive-hill)"
      />
      <path
        d="M-20 518c164-77 250 64 394 0s205-79 338-14 208-4 309-58"
        fill="none"
        opacity=".72"
        stroke="#f5f5ef"
        strokeWidth="7"
      />
      <path
        d="M-20 550c164-77 250 64 394 0s205-79 338-14 208-4 309-58M-20 582c164-77 250 64 394 0s205-79 338-14 208-4 309-58"
        fill="none"
        opacity=".35"
        stroke="#f5f5ef"
        strokeWidth="2"
      />
      <path
        d="M0 426c150-70 258 72 405 3s218-82 338-20 162 25 257-34v245H0Z"
        fill="#244e3c"
        opacity=".92"
      />
    </svg>
  )
}

function GalleryLightbox({
  photo,
  index,
  total,
  closeButtonRef,
  dialogRef,
  direction,
  onClose,
  onMove,
  reduceMotion,
}) {
  if (!photo) return null

  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="gallery-lightbox"
      exit={{ opacity: 0 }}
      initial={reduceMotion ? false : { opacity: 0 }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      role="presentation"
      transition={{ duration: reduceMotion ? 0 : 0.2 }}
    >
      <motion.section
        aria-labelledby="gallery-lightbox-title"
        aria-modal="true"
        className="gallery-lightbox__dialog"
        initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.97 }}
        ref={dialogRef}
        role="dialog"
        transition={{ duration: reduceMotion ? 0 : 0.24 }}
      >
        <div className="gallery-lightbox__toolbar">
          <p aria-live="polite" className="gallery-lightbox__position">
            {String(index + 1).padStart(2, '0')} /{' '}
            {String(total).padStart(2, '0')}
          </p>
          <button
            aria-label="Tutup tampilan foto"
            className="gallery-lightbox__close"
            onClick={onClose}
            ref={closeButtonRef}
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <div className="gallery-lightbox__image-wrap">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              animate={{ opacity: 1, scale: 1, x: 0 }}
              className="gallery-lightbox__image-transition"
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.99, x: direction * -12 }}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.99, x: direction * 12 }}
              key={photo.id}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.2, 0.65, 0.25, 1] }}
            >
              <ImageWithSkeleton
                alt={photo.alt}
                className="gallery-lightbox__image"
                decoding="async"
                loading="eager"
                mode="contain"
                src={photo.image}
                frameClassName="gallery-lightbox__frame"
              />
            </motion.div>
          </AnimatePresence>
          <button
            aria-label="Foto sebelumnya"
            className="gallery-lightbox__arrow gallery-lightbox__arrow--previous"
            disabled={total < 2}
            onClick={() => onMove(-1)}
            type="button"
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            aria-label="Foto berikutnya"
            className="gallery-lightbox__arrow gallery-lightbox__arrow--next"
            disabled={total < 2}
            onClick={() => onMove(1)}
            type="button"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className="gallery-lightbox__caption">
          <div>
            <h2 id="gallery-lightbox-title">{photo.title}</h2>
            <p>{photo.description}</p>
            {photo.isIllustration && (
              <p className="gallery-lightbox__illustration-note">
                Foto ilustrasi
              </p>
            )}
          </div>
        </div>
      </motion.section>
    </motion.div>
  )
}

function GalleryPage() {
  const reduceMotion = useReducedMotion()
  const [activeCategory, setActiveCategory] = useState('all')
  const [selectedPhotoId, setSelectedPhotoId] = useState(null)
  const [lightboxDirection, setLightboxDirection] = useState(1)
  const closeButtonRef = useRef(null)
  const dialogRef = useRef(null)
  const openerRef = useRef(null)
  const visibleEntries =
    activeCategory === 'all'
      ? galleryEntries
      : galleryEntries.filter((entry) => entry.category === activeCategory)
  const selectedPhoto = visibleEntries.find(
    (entry) => entry.id === selectedPhotoId,
  )
  const selectedIndex = visibleEntries.findIndex(
    (entry) => entry.id === selectedPhotoId,
  )
  const lightboxOpen = Boolean(selectedPhotoId)

  const openLightbox = (entry, event) => {
    openerRef.current = event.currentTarget
    setLightboxDirection(1)
    setSelectedPhotoId(entry.id)
  }

  const closeLightbox = useCallback(() => {
    setSelectedPhotoId(null)
  }, [])

  const moveLightbox = useCallback(
    (direction) => {
      setLightboxDirection(direction)
      setSelectedPhotoId((currentId) => {
        const currentIndex = visibleEntries.findIndex(
          (entry) => entry.id === currentId,
        )
        if (currentIndex < 0 || visibleEntries.length < 2) return currentId

        const nextIndex =
          (currentIndex + direction + visibleEntries.length) %
          visibleEntries.length
        return visibleEntries[nextIndex].id
      })
    },
    [visibleEntries],
  )

  useEffect(() => {
    if (!lightboxOpen) return undefined

    const previousOverflow = document.body.style.overflow
    const opener = openerRef.current
    const scrollPosition = window.scrollY
    document.body.style.overflow = 'hidden'
    window.dispatchEvent(
      new CustomEvent('ipama:scroll-lock', { detail: { locked: true } }),
    )
    closeButtonRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      window.dispatchEvent(
        new CustomEvent('ipama:scroll-lock', { detail: { locked: false } }),
      )
      window.scrollTo(0, scrollPosition)
      if (opener?.isConnected) opener.focus({ preventScroll: true })
    }
  }, [lightboxOpen])

  useEffect(() => {
    if (!selectedPhoto) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeLightbox()
        return
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        moveLightbox(-1)
        return
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        moveLightbox(1)
        return
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusableElements = dialogRef.current.querySelectorAll(
          'button:not(:disabled)',
        )
        const firstElement = focusableElements[0]
        const lastElement = focusableElements[focusableElements.length - 1]

        if (
          event.shiftKey &&
          (document.activeElement === firstElement ||
            document.activeElement === dialogRef.current)
        ) {
          event.preventDefault()
          lastElement?.focus()
        } else if (
          !event.shiftKey &&
          document.activeElement === lastElement
        ) {
          event.preventDefault()
          firstElement?.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [closeLightbox, moveLightbox, selectedPhoto])

  function handleCategoryChange(categoryId) {
    setActiveCategory(categoryId)
    setSelectedPhotoId(null)
  }

  return (
    <div className="gallery-page">
      <section aria-labelledby="gallery-hero-title" className="gallery-hero">
        <motion.div
          animate={reduceMotion ? undefined : { scale: 1 }}
          initial={reduceMotion ? false : { scale: 1.04 }}
          style={{ position: 'absolute', inset: 0, zIndex: -2 }}
          transition={{ duration: reduceMotion ? 0 : 1.1, ease: [0.2, 0.65, 0.25, 1] }}
        >
          <ImageWithSkeleton
            alt="Anggota IPAMA mengikuti acara Dies Natalis ke-4."
            className="gallery-hero__image"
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
              Setiap perjalanan
              <span>punya cerita.</span>
            </h1>
            <p className="gallery-hero__description">
              Kumpulan momen, pengalaman, dan perjalanan keluarga besar IPAMA
              dalam mengenal alam, membangun kebersamaan, serta mengabdi kepada
              lingkungan dan masyarakat.
            </p>
          </motion.div>
        </div>
      </section>

      <section
        aria-labelledby="gallery-stories-title"
        className="gallery-stories"
        id="stories-from-the-field"
      >
        <div className="gallery-container">
          <div className="gallery-stories__heading">
            <div>
              <SectionMarker number="01" label="CERITA DARI LAPANGAN" />
              <p className="gallery-eyebrow gallery-eyebrow--dark">
                IPAMA FIELD JOURNAL
              </p>
              <h2 id="gallery-stories-title">Stories from the Field</h2>
            </div>
            <p className="gallery-stories__intro">
              Dokumentasi terpilih dari kegiatan IPAMA, mulai dari pembinaan
              lapangan dan panjat tebing hingga pengarungan serta pengabdian.
            </p>
          </div>

          <div aria-label="Filter kategori galeri" className="gallery-filters">
            {galleryCategories.map((category) => {
              const count =
                category.id === 'all'
                  ? galleryEntries.length
                  : galleryEntries.filter(
                      (entry) => entry.category === category.id,
                    ).length

              return (
                <button
                  aria-pressed={activeCategory === category.id}
                  className={`gallery-filter${activeCategory === category.id ? ' is-active' : ''}`}
                  key={category.id}
                  onClick={() => handleCategoryChange(category.id)}
                  type="button"
                >
                  <span>{category.label}</span>
                  <span className="gallery-filter__count">
                    {String(count).padStart(2, '0')}
                  </span>
                </button>
              )
            })}
          </div>

          <p aria-live="polite" className="gallery-results" role="status">
            Menampilkan {String(visibleEntries.length).padStart(2, '0')} foto
          </p>

          <div
            className={`gallery-grid${activeCategory === 'all' ? '' : ' gallery-grid--filtered'}`}
          >
            <AnimatePresence initial={false}>
              {visibleEntries.map((entry, index) => (
                <GalleryCard
                  entry={entry}
                  index={index}
                  key={entry.id}
                  onOpen={openLightbox}
                  reduceMotion={reduceMotion}
                />
              ))}
              {visibleEntries.length === 0 && (
                <motion.p
                  animate={{ opacity: 1 }}
                  className="gallery-empty"
                  exit={reduceMotion ? undefined : { opacity: 0 }}
                  initial={reduceMotion ? false : { opacity: 0 }}
                  key="empty-gallery"
                >
                  Belum ada foto pada kategori ini.
                </motion.p>
              )}
            </AnimatePresence>
            <AnimatePresence initial={false}>
              {activeCategory === 'all' && (
                <motion.aside
                  className="gallery-editorial-note"
                  initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: 10 }}
                  key="archive-note"
                  transition={{ duration: reduceMotion ? 0 : 0.4 }}
                >
                  <span>ARSIP / CATATAN</span>
                  <p>
                    Foto kegiatan yang tersedia berasal dari arsip IPAMA.
                    Dokumentasi yang belum sesuai konteks tetap ditandai sebagai
                    ilustrasi.
                  </p>
                  <span aria-hidden="true" className="gallery-editorial-note__mark">
                    IPAMA — FIELD JOURNAL
                  </span>
                </motion.aside>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="gallery-video-title"
        className="gallery-video"
      >
        <div className="gallery-container gallery-video__layout">
          <div className="gallery-video__stage">
            <ArchiveArtwork />
            <div aria-hidden="true" className="gallery-video__stage-shade" />
            <p>ARSIP VIDEO<br />BELUM TERSEDIA</p>
          </div>
          <div className="gallery-video__copy">
            <SectionMarker number="02" label="GAMBAR BERGERAK" light />
            <p className="gallery-eyebrow">VIDEO JOURNAL</p>
            <h2 id="gallery-video-title">Stories in motion.</h2>
            <p>
              Belum ada video dokumentasi IPAMA yang tersedia. Bagian ini
              disiapkan untuk arsip video asli ketika materi telah diterima
              dan terverifikasi.
            </p>
            <span className="gallery-video__status">
              <span aria-hidden="true" />
              MENUNGGU ARSIP RESMI
            </span>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="gallery-closing-title"
        className="gallery-closing"
      >
        <div className="gallery-container gallery-closing__inner">
          <SectionMarker number="03" label="SELANJUTNYA" />
          <div className="gallery-closing__body">
            <div>
              <p className="gallery-eyebrow gallery-eyebrow--dark">
                STORIES BEYOND THE FRAME
              </p>
              <h2 id="gallery-closing-title">
                Perjalanan Kami
                <span>Belum Berakhir.</span>
              </h2>
              <p className="gallery-closing__description">
                Setiap dokumentasi menyimpan cerita tentang proses, kebersamaan,
                dan pengalaman yang membentuk perjalanan IPAMA.
              </p>
            </div>
            <div className="gallery-closing__actions">
              <Link className="gallery-button gallery-button--outline" to="/tentang">
                Kenali IPAMA <span aria-hidden="true">↗</span>
              </Link>
              <Link className="gallery-button gallery-button--gold" to="/pendaftaran">
                Gabung Bersama IPAMA <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {createPortal(
        <AnimatePresence>
          {selectedPhoto && (
            <GalleryLightbox
              closeButtonRef={closeButtonRef}
              direction={lightboxDirection}
              dialogRef={dialogRef}
              index={selectedIndex}
              onClose={closeLightbox}
              onMove={moveLightbox}
              photo={selectedPhoto}
              reduceMotion={reduceMotion}
              total={visibleEntries.length}
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  )
}

export default GalleryPage
