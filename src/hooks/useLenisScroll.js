import { useEffect, useRef } from 'react'

function useLenisScroll() {
  const lenisRef = useRef(null)

  useEffect(() => {
    const motionPreference = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )
    let lenis = null
    let updateLenis = null
    let updateScrollTrigger = null
    let scrollLocked = false
    let disposed = false
    let gsap = null
    let ScrollTrigger = null
    let Lenis = null
    let dependenciesPromise = null

    const stopLenis = () => {
      if (!lenis) return

      lenis.off('scroll', updateScrollTrigger)
      lenis.destroy()
      gsap.ticker.remove(updateLenis)
      lenis = null
      updateLenis = null
      updateScrollTrigger = null
      lenisRef.current = null
    }

    const handleScrollLock = (event) => {
      scrollLocked = Boolean(event.detail?.locked)
      if (!lenis) return

      if (scrollLocked) {
        lenis.stop()
      } else {
        lenis.start()
      }
    }

    const startLenis = () => {
      if (motionPreference.matches || lenis) return

      lenis = new Lenis({ autoRaf: false, lerp: 0.09 })
      updateLenis = (time) => lenis.raf(time * 1000)
      updateScrollTrigger = () => ScrollTrigger.update()
      lenisRef.current = lenis
      lenis.on('scroll', updateScrollTrigger)
      gsap.ticker.add(updateLenis)
      if (scrollLocked) lenis.stop()
    }

    const loadDependencies = () => {
      if (!dependenciesPromise) {
        dependenciesPromise = Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
          import('lenis'),
        ]).then(([gsapModule, scrollTriggerModule, lenisModule]) => {
          if (disposed) return

          gsap = gsapModule.default
          ScrollTrigger = scrollTriggerModule.ScrollTrigger
          Lenis = lenisModule.default
          gsap.registerPlugin(ScrollTrigger)
        })
      }

      return dependenciesPromise
    }

    window.addEventListener('ipama:scroll-lock', handleScrollLock)

    const syncMotionPreference = () => {
      if (motionPreference.matches) {
        stopLenis()
      } else {
        loadDependencies()
          .then(() => {
            if (!disposed && !motionPreference.matches) startLenis()
          })
          .catch((error) => {
            console.error('Gagal memuat dependensi smooth scroll IPAMA.', error)
          })
      }
    }

    if (!motionPreference.matches) syncMotionPreference()
    motionPreference.addEventListener('change', syncMotionPreference)

    return () => {
      disposed = true
      motionPreference.removeEventListener('change', syncMotionPreference)
      window.removeEventListener('ipama:scroll-lock', handleScrollLock)
      stopLenis()
    }
  }, [])

  return lenisRef
}

export default useLenisScroll
