import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import ImageWithSkeleton from '../media/ImageWithSkeleton.jsx'

function GalleryLightbox({
  albumTitle,
  photos,
  initialIndex,
  openerRef,
  onClose,
  reduceMotion,
}) {
  const [index, setIndex] = useState(initialIndex)
  const [direction, setDirection] = useState(1)
  const closeButtonRef = useRef(null)
  const dialogRef = useRef(null)
  const photo = photos[index]

  const movePhoto = useCallback(
    (step) => {
      if (photos.length < 2) return
      setDirection(step)
      setIndex((current) => (current + step + photos.length) % photos.length)
    },
    [photos.length],
  )

  useEffect(() => {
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
  }, [openerRef])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        movePhoto(-1)
        return
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        movePhoto(1)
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
  }, [movePhoto, onClose])

  if (!photo) return null

  return createPortal(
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
            {String(photos.length).padStart(2, '0')}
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
              exit={
                reduceMotion
                  ? undefined
                  : { opacity: 0, scale: 0.99, x: direction * -12 }
              }
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, scale: 0.99, x: direction * 12 }
              }
              key={photo.id}
              transition={{
                duration: reduceMotion ? 0 : 0.2,
                ease: [0.2, 0.65, 0.25, 1],
              }}
            >
              <ImageWithSkeleton
                alt={photo.alt}
                className="gallery-lightbox__image"
                decoding="async"
                loading="eager"
                mode="contain"
                objectFit="contain"
                src={photo.image}
                frameClassName="gallery-lightbox__frame"
              />
            </motion.div>
          </AnimatePresence>
          <button
            aria-label="Foto sebelumnya"
            className="gallery-lightbox__arrow gallery-lightbox__arrow--previous"
            disabled={photos.length < 2}
            onClick={() => movePhoto(-1)}
            type="button"
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            aria-label="Foto berikutnya"
            className="gallery-lightbox__arrow gallery-lightbox__arrow--next"
            disabled={photos.length < 2}
            onClick={() => movePhoto(1)}
            type="button"
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className="gallery-lightbox__caption">
          <h2 id="gallery-lightbox-title">{albumTitle}</h2>
        </div>
      </motion.section>
    </motion.div>,
    document.body,
  )
}

export default GalleryLightbox
