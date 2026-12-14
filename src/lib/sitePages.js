export const STATIC_PAGE_ROUTES = {
  home: '/',
  tentang: '/tentang',
  sejarah: '/sejarah',
  'struktur-organisasi': '/struktur-organisasi',
  'gunung-hutan': '/divisi/gunung-hutan',
  'rock-climbing': '/divisi/rock-climbing',
  'arung-jeram': '/divisi/arung-jeram',
  galeri: '/galeri',
  pendaftaran: '/pendaftaran',
}

export const STATIC_PAGE_LABELS = {
  home: 'Home',
  tentang: 'Tentang IPAMA',
  sejarah: 'Sejarah',
  'struktur-organisasi': 'Struktur Organisasi',
  'gunung-hutan': 'Divisi Gunung Hutan',
  'rock-climbing': 'Divisi Rock Climbing',
  'arung-jeram': 'Divisi Arung Jeram',
  galeri: 'Galeri',
  pendaftaran: 'Pendaftaran',
}

export function getPagePath(slug) {
  return STATIC_PAGE_ROUTES[slug] ?? `/halaman/${encodeURIComponent(slug)}`
}

export function normalizePageContent(content) {
  if (!Array.isArray(content)) {
    throw new Error('Konten halaman harus berupa daftar paragraf.')
  }

  return content.map((block, index) => {
    if (
      !block ||
      typeof block !== 'object' ||
      block.type !== 'paragraph' ||
      typeof block.text !== 'string'
    ) {
      throw new Error(`Paragraf ke-${index + 1} tidak valid.`)
    }

    return { type: 'paragraph', text: block.text }
  })
}

export function cleanPageContent(blocks) {
  return normalizePageContent(blocks)
    .map((block) => ({ ...block, text: block.text.trim() }))
    .filter((block) => block.text.length > 0)
}
