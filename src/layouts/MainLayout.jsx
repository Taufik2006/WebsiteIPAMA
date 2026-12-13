import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import '../App.css'
import InteractiveCarabiner from '../components/InteractiveCarabiner.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import SiteHeader from '../components/navigation/SiteHeader.jsx'
import ScrollCompass from '../components/ScrollCompass.jsx'
import PageMetadata from '../components/seo/PageMetadata.jsx'
import { PageLoadingSkeleton } from '../components/ui/Skeleton.jsx'
import { getPageMetadata } from '../data/routeMetadata.js'
import useLenisScroll from '../hooks/useLenisScroll.js'

function RouteScrollManager({ lenisRef }) {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (hash) {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)))

        if (target && lenisRef.current) {
          lenisRef.current.scrollTo(target)
        } else {
          target?.scrollIntoView()
        }
        return
      }

      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true })
      } else {
        window.scrollTo(0, 0)
      }
    })

    return () => window.cancelAnimationFrame(frame)
  }, [pathname, hash, lenisRef])

  return null
}

function MainLayout() {
  const { pathname } = useLocation()
  const lenisRef = useLenisScroll()
  const metadataPath =
    pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
  const metadata = getPageMetadata(metadataPath)
  const isFullWidthPage =
    pathname === '/tentang' ||
    pathname === '/sejarah' ||
    pathname === '/galeri' ||
    pathname.startsWith('/galeri/') ||
    pathname === '/artikel' ||
    pathname.startsWith('/artikel/') ||
    pathname === '/pendaftaran' ||
    pathname === '/struktur-organisasi' ||
    pathname === '/divisi/gunung-hutan' ||
    pathname === '/divisi/rock-climbing' ||
    pathname === '/divisi/arung-jeram'
  const mainClass =
    pathname === '/'
      ? 'site-main'
      : isFullWidthPage
        ? 'site-main site-main--full-width'
        : 'site-main site-main--contained'

  return (
    <div className="site-layout">
      <PageMetadata metadata={metadata} pathname={metadataPath} />
      <RouteScrollManager lenisRef={lenisRef} />
      <SiteHeader key={pathname} />
      <InteractiveCarabiner />
      <main className={mainClass}>
        <div className="site-route" key={pathname}>
          <Suspense fallback={<PageLoadingSkeleton />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
      <ScrollCompass lenisRef={lenisRef} />
    </div>
  )
}

export default MainLayout
