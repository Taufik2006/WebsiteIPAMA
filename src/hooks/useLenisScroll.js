import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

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

    window.addEventListener('ipama:scroll-lock', handleScrollLock)

    const syncMotionPreference = () => {
      if (motionPreference.matches) {
        stopLenis()
      } else {
        startLenis()
      }
    }

    syncMotionPreference()
    motionPreference.addEventListener('change', syncMotionPreference)

    return () => {
      motionPreference.removeEventListener('change', syncMotionPreference)
      window.removeEventListener('ipama:scroll-lock', handleScrollLock)
      stopLenis()
    }
  }, [])

  return lenisRef
}

export default useLenisScroll
