export const primaryNavigation = [
  { to: '/', label: 'Home', end: true },
  { to: '/tentang', label: 'Tentang IPAMA' },
  { to: '/sejarah', label: 'Sejarah' },
  { to: '/struktur-organisasi', label: 'Struktur Organisasi' },
  { to: '/galeri', label: 'Galeri' },
  { to: '/artikel', label: 'Artikel' },
]

export const divisionNavigation = [
  { to: '/divisi/gunung-hutan', label: 'Gunung Hutan' },
  { to: '/divisi/rock-climbing', label: 'Rock Climbing' },
  { to: '/divisi/arung-jeram', label: 'Arung Jeram' },
]

export function navigationLinkClass({ isActive }) {
  return isActive ? 'navigation-link is-active' : 'navigation-link'
}
