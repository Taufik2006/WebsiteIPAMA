import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import DivisionsDropdown from './DivisionsDropdown.jsx'
import MobileNavigation from './MobileNavigation.jsx'
import ipamaLogo from '../../assets/ipama-logo.png'
import {
  navigationLinkClass,
  primaryNavigation,
} from './navigationData.js'
import '../../styles/navigation.css'

function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [divisionsOpen, setDivisionsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const headerRef = useRef(null)
  const menuToggleRef = useRef(null)

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false)
    setDivisionsOpen(false)
  }, [])

  useEffect(() => {
    function updateScrolledState() {
      setIsScrolled(window.scrollY > 24)
    }

    updateScrolledState()
    window.addEventListener('scroll', updateScrolledState, { passive: true })

    return () => {
      window.removeEventListener('scroll', updateScrolledState)
    }
  }, [])

  useEffect(() => {
    if (!mobileOpen) return undefined

    function handlePointerDown(event) {
      if (!headerRef.current?.contains(event.target)) {
        closeMobileMenu()
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        closeMobileMenu()
        menuToggleRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [closeMobileMenu, mobileOpen])

  return (
    <header
      className={`site-header${isScrolled ? ' is-scrolled' : ''}`}
      ref={headerRef}
    >
      <div className="site-header__panel">
        <div className="site-header__bar">
          <Link
            className="site-brand site-brand--header"
            to="/"
            aria-label="IPAMA, ke beranda"
          >
            <img
              alt=""
              aria-hidden="true"
              className="site-brand__logo"
              decoding="async"
              height="44"
              src={ipamaLogo}
              width="44"
            />
            <span className="site-brand__lockup">
              <span className="site-brand__name">IPAMA</span>
              <span className="site-brand__descriptor">
                Ikatan Pecinta Alam Gema
              </span>
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="desktop-navigation">
            {primaryNavigation.slice(0, 4).map(({ to, label, end }) => (
              <NavLink
                className={navigationLinkClass}
                end={end}
                key={to}
                to={to}
              >
                {label}
              </NavLink>
            ))}
            <DivisionsDropdown />
            {primaryNavigation.slice(4).map(({ to, label }) => (
              <NavLink className={navigationLinkClass} key={to} to={to}>
                {label}
              </NavLink>
            ))}
          </nav>

          <Link className="header-cta desktop-cta" to="/pendaftaran">
            Gabung Bersama
            <span aria-hidden="true">↗</span>
          </Link>

          <button
            aria-controls="mobile-primary-navigation"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className={`mobile-menu-toggle${mobileOpen ? ' is-open' : ''}`}
            onClick={() => {
              if (mobileOpen) {
                closeMobileMenu()
              } else {
                setMobileOpen(true)
              }
            }}
            ref={menuToggleRef}
            type="button"
          >
            <span aria-hidden="true" className="mobile-menu-toggle__line" />
            <span aria-hidden="true" className="mobile-menu-toggle__line" />
            <span aria-hidden="true" className="mobile-menu-toggle__line" />
            <span className="visually-hidden">
              {mobileOpen ? 'Tutup menu' : 'Buka menu'}
            </span>
          </button>
        </div>

        <MobileNavigation
          divisionsOpen={divisionsOpen}
          isOpen={mobileOpen}
          onNavigate={closeMobileMenu}
          onToggleDivisions={() => setDivisionsOpen((open) => !open)}
        />
      </div>
    </header>
  )
}

export default SiteHeader
