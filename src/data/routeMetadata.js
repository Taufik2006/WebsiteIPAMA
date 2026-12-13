export const SITE_NAME = 'Ikatan Pecinta Alam Gema (IPAMA)'
export const SOCIAL_IMAGE = '/ipama-social.webp'

export const PUBLIC_PAGE_METADATA = {
  '/': {
    title: 'IPAMA — Ikatan Pecinta Alam Gema | Tangguh, Teguh, Tabah',
    description:
      'Ikatan Pecinta Alam Gema (IPAMA), organisasi mahasiswa pecinta alam dengan semangat Tangguh, Teguh, Tabah. Kenali profil, divisi, artikel, dan galeri.',
    type: 'website',
  },
  '/tentang': {
    title: 'Tentang IPAMA | Ikatan Pecinta Alam Gema',
    description:
      'Kenali profil, identitas, visi, misi, dan tujuan Ikatan Pecinta Alam Gema sebagai organisasi mahasiswa pecinta alam.',
    type: 'website',
  },
  '/sejarah': {
    title: 'Sejarah IPAMA | Ikatan Pecinta Alam Gema',
    description:
      'Telusuri perjalanan IPAMA dari gagasan awal, proses perintisan, hingga pengembangan organisasi berdasarkan informasi yang tersedia.',
    type: 'website',
  },
  '/struktur-organisasi': {
    title: 'Struktur Organisasi IPAMA',
    description:
      'Kenali struktur organisasi IPAMA dan keterangan mengenai data kepengurusan yang telah tersedia dan terverifikasi.',
    type: 'website',
  },
  '/divisi/gunung-hutan': {
    title: 'Divisi Gunung Hutan | IPAMA',
    description:
      'Kenali Divisi Gunung Hutan IPAMA: pembelajaran perjalanan gunung, eksplorasi hutan, navigasi, keselamatan, dan konservasi.',
    type: 'website',
  },
  '/divisi/rock-climbing': {
    title: 'Divisi Rock Climbing | IPAMA',
    description:
      'Informasi Divisi Rock Climbing IPAMA mengenai pengenalan panjat tebing, teknik, peralatan, kerja sama, dan keselamatan.',
    type: 'website',
  },
  '/divisi/arung-jeram': {
    title: 'Divisi Arung Jeram | IPAMA',
    description:
      'Informasi Divisi Arung Jeram IPAMA mengenai lingkungan sungai, kerja sama tim, perlengkapan, keselamatan, dan konservasi.',
    type: 'website',
  },
  '/galeri': {
    title: 'Galeri IPAMA | Cerita Visual dari Alam',
    description:
      'Jelajahi album dokumentasi kegiatan IPAMA berdasarkan kegiatan organisasi.',
    type: 'website',
  },
  '/artikel': {
    title: 'Artikel dan Wawasan | IPAMA',
    description:
      'Baca artikel edukatif tentang pendakian, etika alam bebas, keselamatan panjat tebing, arung jeram, konservasi, dan pengabdian.',
    type: 'website',
  },
  '/artikel/mengenal-dasar-pendakian-untuk-pemula': {
    title: 'Mengenal Dasar Pendakian Gunung untuk Pemula | IPAMA',
    description:
      'Persiapan, pemahaman risiko, dan sikap saling menjaga untuk pendakian gunung yang bertanggung jawab.',
    type: 'article',
  },
  '/artikel/etika-alam-bebas-tanpa-meninggalkan-jejak': {
    title: 'Etika Alam Bebas: Hadir Tanpa Meninggalkan Jejak | IPAMA',
    description:
      'Pelajari etika berkunjung ke alam bebas, menjaga lingkungan, dan menghormati ruang hidup bersama.',
    type: 'article',
  },
  '/artikel/menjaga-keselamatan-panjat-tebing': {
    title: 'Mengenal Keselamatan dalam Kegiatan Panjat Tebing | IPAMA',
    description:
      'Prinsip keselamatan, komunikasi, dan persiapan dalam kegiatan panjat tebing.',
    type: 'article',
  },
  '/artikel/kerja-sama-tim-dalam-arung-jeram': {
    title: 'Kerja Sama Tim dalam Kegiatan Arung Jeram | IPAMA',
    description:
      'Kerja sama tim, komunikasi, dan keselamatan sebagai dasar kegiatan arung jeram.',
    type: 'article',
  },
  '/artikel/menjaga-lingkungan-melalui-konservasi': {
    title: 'Menjaga Lingkungan melalui Upaya Konservasi | IPAMA',
    description:
      'Mengenal kepedulian terhadap lingkungan melalui upaya konservasi yang berkelanjutan.',
    type: 'article',
  },
  '/artikel/peran-organisasi-pecinta-alam-dalam-pengabdian': {
    title: 'Peran Organisasi Pecinta Alam dalam Pengabdian | IPAMA',
    description:
      'Gagasan tentang peran organisasi pecinta alam dalam belajar, kolaborasi, dan pengabdian masyarakat.',
    type: 'article',
  },
  '/pendaftaran': {
    title: 'Pendaftaran Anggota IPAMA | Bergabung Bersama',
    description:
      'Kenali IPAMA dan mulai pendaftaran anggota melalui tautan Google Forms resmi organisasi.',
    type: 'website',
  },
}

export function getPageMetadata(pathname) {
  const albumSlug = pathname.match(/^\/galeri\/([^/]+)$/)?.[1]

  if (albumSlug) {
    const albumTitle = albumSlug
      .split('-')
      .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
      .join(' ')

    return {
      title: `${albumTitle} | Galeri IPAMA`,
      description: `Dokumentasi kegiatan ${albumTitle} IPAMA.`,
      type: 'website',
    }
  }

  return (
    PUBLIC_PAGE_METADATA[pathname] ?? {
      title: 'Halaman tidak ditemukan | IPAMA',
      description:
        'Halaman yang diminta tidak tersedia. Kunjungi situs IPAMA untuk menjelajahi informasi organisasi.',
      type: 'website',
      robots: 'noindex,follow',
    }
  )
}
