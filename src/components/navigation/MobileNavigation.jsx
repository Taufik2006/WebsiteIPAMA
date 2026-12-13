import { LayoutGroup } from 'motion/react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import ActiveNavigationLink, {
  ActiveNavigationBubble,
} from './ActiveNavigationLink.jsx'
import {
  divisionNavigation,
  navigationLinkClass,
  primaryNavigation,
} from './navigationData.js'

function MobileNavigation({
  divisionsOpen,
  isOpen,
  onNavigate,
  onToggleDivisions,
}) {
  const { pathname } = useLocation()
  const isDivisionActive = pathname.startsWith('/divisi/')

  return (
    <LayoutGroup id="mobile-primary-navigation">
      <nav
        aria-hidden={!isOpen}
        aria-label="Navigasi seluler"
        className={`mobile-navigation${isOpen ? ' is-open' : ''}`}
        id="mobile-primary-navigation"
        inert={!isOpen}
      >
        <div className="mobile-navigation__inner">
          <ul className="mobile-navigation__list">
            {primaryNavigation.slice(0, 4).map(({ to, label, end }) => (
              <li key={to}>
                <ActiveNavigationLink
                  end={end}
                  label={label}
                  layoutId="active-bubble"
                  onClick={onNavigate}
                  to={to}
                />
              </li>
            ))}
            <li className="mobile-divisions">
              <button
                aria-controls="mobile-division-links"
                aria-expanded={divisionsOpen}
                className={`navigation-link mobile-divisions__trigger${isDivisionActive ? ' is-active' : ''}`}
                onClick={onToggleDivisions}
                type="button"
              >
                {isDivisionActive && (
                  <ActiveNavigationBubble layoutId="active-bubble" />
                )}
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
                aria-hidden={!divisionsOpen}
                className={`mobile-divisions__panel${divisionsOpen ? ' is-open' : ''}`}
                id="mobile-division-links"
                inert={!divisionsOpen}
              >
                {divisionNavigation.map(({ to, label }) => (
                  <NavLink
                    className={navigationLinkClass}
                    key={to}
                    onClick={onNavigate}
                    to={to}
                  >
                    {label}
                  </NavLink>
                ))}
              </div>
            </li>
            {primaryNavigation.slice(4).map(({ to, label }) => (
              <li key={to}>
                <ActiveNavigationLink
                  label={label}
                  layoutId="active-bubble"
                  onClick={onNavigate}
                  to={to}
                />
              </li>
            ))}
          </ul>
          <Link
            className="header-cta mobile-navigation__cta ui-button ui-button--primary"
            onClick={onNavigate}
            to="/pendaftaran"
          >
            Gabung Bersama
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </nav>
    </LayoutGroup>
  )
}

export default MobileNavigation
