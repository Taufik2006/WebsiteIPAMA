import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import BotanicalCornerDecorations from '../components/BotanicalCornerDecorations.jsx'
import GalleryLightbox from '../components/gallery/GalleryLightbox.jsx'
import ImageWithSkeleton from '../components/media/ImageWithSkeleton.jsx'
import { galleryAlbums } from '../data/galleryData.js'
import './GalleryPage.css'

function GalleryAlbumPage() {
  const { albumSlug } = useParams()
  const album = galleryAlbums.find((item) => item.slug === albumSlug)
  const photos = album?.photos ?? []
  const reduceMotion = useReducedMotion()
  const trackRef = useRef(null)
  const photoRefs = useRef([])
  const openerRef = useRef(null)
  const scrollIdleTimerRef = useRef(null)
  const activeIndexRef = useRef(0)
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(null)

  const scrollToPhoto = useCallback(
    (index, behavior = 'smooth') => {
      const targetIndex = Math.max(0, Math.min(index, photos.length - 1))
      const track = trackRef.current
      const photo = photoRefs.current[targetIndex]
      if (!track || !photo) return

      const trackBounds = track.getBoundingClientRect()
      const photoBounds = photo.getBoundingClientRect()
      const centeredLeft =
        track.scrollLeft +
        photoBounds.left -
        trackBounds.left -
        (track.clientWidth - photo.clientWidth) / 2
      track.scrollTo({
        left: centeredLeft,
        behavior: reduceMotion ? 'auto' : behavior,
      })
      activeIndexRef.current = targetIndex
      setActiveIndex(targetIndex)
    },
    [photos.length, reduceMotion],
  )

  useEffect(
    () => () => {
      window.clearTimeout(scrollIdleTimerRef.current)
    },
    [],
  )

  function updateActivePhoto(event) {
    const track = event.currentTarget
    window.clearTimeout(scrollIdleTimerRef.current)
    scrollIdleTimerRef.current = window.setTimeout(() => {
      if (!track.isConnected) return
      const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2
      let closestIndex = 0
      let closestDistance = Number.POSITIVE_INFINITY

      photoRefs.current.forEach((photo, index) => {
        if (!photo) return
        const bounds = photo.getBoundingClientRect()
        const distance = Math.abs(bounds.left + bounds.width / 2 - trackCenter)
        if (distance < closestDistance) {
          closestDistance = distance
          closestIndex = index
        }
      })

      activeIndexRef.current = closestIndex
      setActiveIndex(closestIndex)
    }, 140)
  }

  function handleTrackKeyDown(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      scrollToPhoto(activeIndex + (event.key === 'ArrowRight' ? 1 : -1))
    }
  }

  function openLightbox(index, event) {
    openerRef.current = event.currentTarget
    setSelectedPhotoIndex(index)
  }

  const closeLightbox = useCallback(() => {
    setSelectedPhotoIndex(null)
  }, [])

  if (!album) {
    return (
      <div className="gallery-page gallery-album-not-found botanical-corner-surface">
        <BotanicalCornerDecorations />
        <div className="gallery-container">
          <h1>Album tidak ditemukan</h1>
          <Link
            className="gallery-back-link ui-button ui-button--glass-surface ui-button--compact"
            to="/galeri"
          >
            <span aria-hidden="true">←</span>
            Kembali ke semua album
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="gallery-page gallery-album-page">
      <section
        aria-labelledby="gallery-album-title"
        className="gallery-album-detail botanical-corner-surface"
      >
        <BotanicalCornerDecorations />
        <div className="gallery-container">
          <Link
            className="gallery-back-link ui-button ui-button--glass-surface ui-button--compact"
            to="/galeri"
          >
            <span aria-hidden="true">←</span>
            Semua album
          </Link>

          <header className="gallery-album-detail__heading">
            <div>
              <p className="gallery-album-detail__eyebrow">
                ALBUM DOKUMENTASI
              </p>
              <h1 id="gallery-album-title">{album.title}</h1>
            </div>
            <p className="gallery-album-detail__count">
              {photos.length} foto
            </p>
          </header>

          <div
            className="gallery-album-carousel"
          >
            <button
              aria-label="Foto sebelumnya"
              className="gallery-album-carousel__arrow gallery-album-carousel__arrow--previous"
              disabled={activeIndex === 0}
              onClick={() => {
                scrollToPhoto(activeIndex - 1)
              }}
              type="button"
            >
              <span aria-hidden="true">←</span>
            </button>

            <div
              aria-label={`Foto album ${album.title}`}
              className="gallery-album-carousel__track"
              onKeyDown={handleTrackKeyDown}
              onScroll={updateActivePhoto}
              ref={trackRef}
              role="region"
              tabIndex={0}
            >
              {photos.map((photo, index) => (
                <motion.button
                  aria-label={`Perbesar foto ${index + 1} dari ${photos.length}`}
                  className="gallery-album-photo"
                  key={photo.id}
                  onClick={(event) => openLightbox(index, event)}
                  ref={(element) => {
                    photoRefs.current[index] = element
                  }}
                  type="button"
                  whileHover={reduceMotion ? undefined : { y: -4 }}
                >
                  <ImageWithSkeleton
                    alt={photo.alt}
                    className="gallery-album-photo__image"
                    decoding="async"
                    loading={index < 2 ? 'eager' : 'lazy'}
                    objectFit="contain"
                    src={photo.image}
                    frameClassName="gallery-album-photo__frame"
                  />
                  <span className="gallery-album-photo__index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </motion.button>
              ))}
            </div>

            <button
              aria-label="Foto berikutnya"
              className="gallery-album-carousel__arrow gallery-album-carousel__arrow--next"
              disabled={activeIndex === photos.length - 1}
              onClick={() => {
                scrollToPhoto(activeIndex + 1)
              }}
              type="button"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <div className="gallery-album-detail__controls">
            <p aria-live="polite" className="gallery-album-detail__position">
              Foto {activeIndex + 1} dari {photos.length}
            </p>
          </div>
        </div>
      </section>

      {selectedPhotoIndex !== null && (
        <GalleryLightbox
          albumTitle={album.title}
          initialIndex={selectedPhotoIndex}
          onClose={closeLightbox}
          openerRef={openerRef}
          photos={photos}
          reduceMotion={Boolean(reduceMotion)}
        />
      )}
    </div>
  )
}

export default GalleryAlbumPage
