import { Link } from 'react-router-dom'
import ipamaLogo from '../assets/ipama-logo.png'
import { divisionNavigation } from './navigation/navigationData.js'
import '../styles/siteFooter.css'

const footerNavigation = [
  { to: '/', label: 'Home' },
  { to: '/tentang', label: 'Tentang IPAMA' },
  { to: '/sejarah', label: 'Sejarah' },
  { to: '/struktur-organisasi', label: 'Struktur Organisasi' },
  { to: '/galeri', label: 'Galeri' },
  { to: '/artikel', label: 'Artikel' },
]

const socialLinks = []

function SiteFooter() {
  return (
    <footer className="site-footer nature-texture nature-texture--field-map">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <Link
            aria-label="IPAMA, ke beranda"
            className="site-brand site-brand--footer"
            to="/"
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
          <p className="site-footer__organization">
            Organisasi mahasiswa pecinta alam dari STIE Gema Widya Bangsa.
          </p>
          <p className="site-footer__motto">Tangguh, Teguh, Tabah.</p>
        </div>

        <nav aria-label="Navigasi footer" className="site-footer__nav">
          <h2>Jelajahi</h2>
          {footerNavigation.map(({ to, label }) => (
            <Link key={to} to={to}>
              {label}
            </Link>
          ))}
        </nav>

        <nav aria-label="Halaman divisi" className="site-footer__nav">
          <h2>Divisi</h2>
          {divisionNavigation.map(({ to, label }) => (
            <Link key={to} to={to}>
              {label}
            </Link>
          ))}
        </nav>

        <div className="site-footer__join">
          <h2>Bergabung dengan IPAMA</h2>
          <p>Lihat halaman pendaftaran anggota baru.</p>
          <a
            className="site-footer__join-link ui-button ui-button--primary"
            href="https://forms.gle/M1BisgF9EPxRTaid7"
            rel="noopener noreferrer"
            target="_blank"
          >
            Pendaftaran anggota baru <span aria-hidden="true">↗</span>
          </a>
          <a
            className="site-footer__social-action site-footer__instagram-link ui-button ui-button--glass-dark"
            href="https://www.instagram.com/ipama.gema/"
            rel="noopener noreferrer"
            target="_blank"
          >
            <svg
              aria-hidden="true"
              className="site-footer__social-action-icon"
              viewBox="0 0 24 24"
              fill="none"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle className="site-footer__instagram-dot" cx="17.25" cy="6.75" r="1" />
            </svg>
            <span className="site-footer__social-action-copy">
              <span>Ikuti Kami di Instagram</span>
              <strong>@ipama.gema</strong>
            </span>
            <span aria-hidden="true" className="site-footer__social-action-arrow">
              ↗
            </span>
          </a>
          <div aria-label="Kontak IPAMA" className="site-footer__contact">
            <a
              className="site-footer__social-action ui-button ui-button--glass-dark"
              href="https://wa.me/62895340482486"
              rel="noopener noreferrer"
              target="_blank"
            >
              <svg
                aria-hidden="true"
                className="site-footer__social-action-icon"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path d="M20.2 11.8a8.2 8.2 0 0 1-12.1 7.2L3.8 20l1-4.1a8.2 8.2 0 1 1 15.4-4.1Z" />
                <path d="M8.6 8.1c.2-.5.4-.5.7-.5h.5c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4 0 .6l-.6.7c-.2.2-.2.4-.1.6.5.9 1.2 1.6 2.1 2.1.2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.7.8c.3.1.4.3.4.5 0 .3-.2 1.2-.7 1.6-.5.5-1.2.7-2 .5-1.1-.2-2.5-.9-3.8-2.1-1.1-1-2.1-2.5-2.4-3.7-.2-.9.1-1.7.5-2.3Z" />
              </svg>
              <span className="site-footer__social-action-copy">
                <span>WhatsApp</span>
                <strong>0895340482486</strong>
              </span>
              <span aria-hidden="true" className="site-footer__social-action-arrow">↗</span>
            </a>
            <a
              className="site-footer__social-action ui-button ui-button--glass-dark"
              href="mailto:ipamagema02@gmail.com"
            >
              <svg
                aria-hidden="true"
                className="site-footer__social-action-icon"
                viewBox="0 0 24 24"
                fill="none"
              >
                <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
                <path d="m4.5 7 7.5 6 7.5-6" />
              </svg>
              <span className="site-footer__social-action-copy">
                <span>Gmail</span>
                <strong>ipamagema02@gmail.com</strong>
              </span>
              <span aria-hidden="true" className="site-footer__social-action-arrow">↗</span>
            </a>
          </div>
          {socialLinks.length > 0 && (
            <nav aria-label="Media sosial" className="site-footer__social">
              {socialLinks.map(({ href, label }) => (
                <a href={href} key={href} rel="noreferrer" target="_blank">
                  {label}
                </a>
              ))}
            </nav>
          )}
        </div>

        <div className="site-footer__bottom">
          <span>© HUMEDIA (Taufik I-046-HAS)</span>
          <span>Ikatan Pecinta Alam Gema</span>
        </div>
      </div>
    </footer>
  )
}

export default SiteFooter
