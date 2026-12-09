import { Link } from 'react-router-dom'
import '../styles/PagePlaceholder.css'

const pageLinks = [
  ['/', 'Home'],
  ['/tentang', 'Tentang IPAMA'],
  ['/sejarah', 'Sejarah IPAMA'],
  ['/struktur-organisasi', 'Struktur Organisasi'],
  ['/divisi/gunung-hutan', 'Divisi Gunung Hutan'],
  ['/divisi/rock-climbing', 'Divisi Rock Climbing'],
  ['/divisi/arung-jeram', 'Divisi Arung Jeram'],
  ['/galeri', 'Galeri Dokumentasi'],
  ['/artikel', 'Artikel atau Berita'],
  ['/pendaftaran', 'Pendaftaran Anggota Baru'],
]

function PagePlaceholder({
  title,
  description = 'Konten halaman ini akan ditambahkan setelah informasi resmi IPAMA tersedia.',
}) {
  return (
    <section className="page-placeholder section-wrap">
      <div className="section-index">
        <span>IPAMA / Informasi</span>
        <span className="index-line" />
      </div>
      <div className="page-placeholder-copy">
        <h1 className="page-placeholder-title">{title}</h1>
        <p>{description}</p>
      </div>
      <nav className="placeholder-navigation" aria-label="Navigasi halaman">
        {pageLinks.map(([to, label]) => (
          <Link key={to} to={to}>
            {label}
          </Link>
        ))}
      </nav>
    </section>
  )
}

export default PagePlaceholder
