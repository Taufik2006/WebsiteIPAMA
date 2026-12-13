import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ActiveNavigationBubble } from './ActiveNavigationLink.jsx'
import {
  divisionNavigation,
  navigationLinkClass,
} from './navigationData.js'

function DivisionsDropdown({ layoutId }) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)
  const triggerRef = useRef(null)
  const { pathname } = useLocation()
  const isDivisionActive = pathname.startsWith('/divisi/')

  useEffect(() => {
    if (!isOpen) return undefined

    function handlePointerDown(event) {
      if (!dropdownRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  function handleMouseLeave() {
    if (!dropdownRef.current?.contains(document.activeElement)) {
      setIsOpen(false)
    }
  }

  return (
    <div
      className={`divisions-dropdown${isOpen ? ' is-open' : ''}`}
      ref={dropdownRef}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={handleMouseLeave}
      onFocus={(event) => {
        if (event.target !== triggerRef.current) {
          setIsOpen(true)
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false)
        }
      }}
    >
      <button
        aria-controls="desktop-division-links"
        aria-expanded={isOpen}
        className={`navigation-link divisions-dropdown__trigger${isDivisionActive ? ' is-active' : ''}`}
        onClick={() => setIsOpen((open) => !open)}
        ref={triggerRef}
        type="button"
      >
        {isDivisionActive && <ActiveNavigationBubble layoutId={layoutId} />}
        <span className="navigation-link__label">Divisi</span>
        <svg
          aria-hidden="true"
          className="divisions-dropdown__chevron"
          viewBox="0 0 16 16"
          fill="none"
        >
          <path d="m3.5 6 4.5 4 4.5-4" />
        </svg>
      </button>
      <div
        aria-hidden={!isOpen}
        className="divisions-dropdown__panel"
        id="desktop-division-links"
        inert={!isOpen}
      >
        {divisionNavigation.map(({ to, label }) => (
          <NavLink className={navigationLinkClass} key={to} to={to}>
            {label}
          </NavLink>
        ))}
      </div>
    </div>
  )
}

export default DivisionsDropdown
