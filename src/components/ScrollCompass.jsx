import { useEffect, useRef } from 'react'
import '../styles/scrollCompass.css'

function ScrollCompass({ lenisRef }) {
  const markerRef = useRef(null)
  const progressRef = useRef(null)
  const iconRef = useRef(null)

  useEffect(() => {
    let frame = 0
    let previousScrollY = window.scrollY
    let previousFrameTime = 0
    let rotation = 0
    let targetRotation = 0
    const motionPreference = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )

    function updateProgress(timestamp) {
      frame = 0

      const { scrollHeight } = document.documentElement
      const scrollableDistance = scrollHeight - window.innerHeight
      const currentScrollY = window.scrollY
      const progress =
        scrollableDistance > 0
          ? Math.min(1, Math.max(0, currentScrollY / scrollableDistance))
          : 0

      if (markerRef.current) {
        markerRef.current.style.top = `${progress * 100}%`
      }

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleY(${progress})`
      }

      const scrollDifference = currentScrollY - previousScrollY
      const frameScale = previousFrameTime
        ? Math.min((timestamp - previousFrameTime) / 16.67, 2)
        : 1

      if (motionPreference.matches) {
        rotation = 0
        targetRotation = 0
      } else {
        if (Math.abs(scrollDifference) > 0.5) {
          targetRotation += scrollDifference * 0.25
        }

        const easing = 1 - 0.78 ** frameScale

        rotation += (targetRotation - rotation) * easing
      }

      previousScrollY = currentScrollY
      previousFrameTime = timestamp

      if (iconRef.current) {
        iconRef.current.style.transform = `rotate(${rotation.toFixed(2)}deg)`
      }

      if (
        !motionPreference.matches &&
        Math.abs(targetRotation - rotation) > 0.05
      ) {
        frame = window.requestAnimationFrame(updateProgress)
      }
    }

    function scheduleProgressUpdate() {
      if (frame) return
      frame = window.requestAnimationFrame(updateProgress)
    }

    window.addEventListener('scroll', scheduleProgressUpdate, {
      passive: true,
    })
    window.addEventListener('resize', scheduleProgressUpdate)
    motionPreference.addEventListener('change', scheduleProgressUpdate)
    scheduleProgressUpdate()

    return () => {
      window.removeEventListener('scroll', scheduleProgressUpdate)
      window.removeEventListener('resize', scheduleProgressUpdate)
      motionPreference.removeEventListener('change', scheduleProgressUpdate)

      if (frame) {
        window.cancelAnimationFrame(frame)
      }
    }
  }, [])

  function scrollToTop() {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: 1.15 })
      return
    }

    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    })
  }

  return (
    <div className="scroll-compass">
      <div className="scroll-compass__travel">
        <div aria-hidden="true" className="scroll-compass__track">
          <span
            className="scroll-compass__progress"
            ref={progressRef}
          />
        </div>
        <button
          aria-label="Kembali ke bagian atas"
          className="scroll-compass__button"
          data-tooltip="Kembali ke atas"
          onClick={scrollToTop}
          ref={markerRef}
          title="Kembali ke atas"
          type="button"
        >
          <svg
            aria-hidden="true"
            className="scroll-compass__icon"
            fill="none"
            ref={iconRef}
            viewBox="0 0 36 36"
          >
            <circle cx="18" cy="18" r="14.5" />
            <path d="M18 3.5v3M18 29.5v3M3.5 18h3M29.5 18h3" />
            <path
              className="scroll-compass__needle"
              d="m22.6 11.4-3.1 7.5-7.1 5.7 3.1-7.5 7.1-5.7Z"
            />
            <circle className="scroll-compass__center" cx="18" cy="18" r="1.5" />
          </svg>
        </button>
      </div>
    </div>
  )
}

export default ScrollCompass
