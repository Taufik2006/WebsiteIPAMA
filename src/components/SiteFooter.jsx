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
            className="site-footer__join-link"
            href="https://forms.gle/M1BisgF9EPxRTaid7"
            rel="noopener noreferrer"
            target="_blank"
          >
            Pendaftaran anggota baru <span aria-hidden="true">↗</span>
          </a>
          <a
            className="site-footer__instagram-link"
            href="https://www.instagram.com/ipama.gema/"
            rel="noopener noreferrer"
            target="_blank"
          >
            <svg
              aria-hidden="true"
              className="site-footer__instagram-icon"
              viewBox="0 0 24 24"
              fill="none"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle className="site-footer__instagram-dot" cx="17.25" cy="6.75" r="1" />
            </svg>
            <span className="site-footer__instagram-copy">
              <span>Ikuti Kami di Instagram</span>
              <strong>@ipama.gema</strong>
            </span>
            <span aria-hidden="true" className="site-footer__instagram-arrow">
              ↗
            </span>
          </a>
          <div aria-label="Kontak IPAMA" className="site-footer__contact">
            <a href="tel:0895340482486">0895340482486</a>
            <a href="mailto:ipamagema02@gmail.com">ipamagema02@gmail.com</a>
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
