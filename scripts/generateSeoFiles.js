import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  PUBLIC_PAGE_METADATA,
  SOCIAL_IMAGE,
} from '../src/data/routeMetadata.js'

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function escapeXml(value) {
  return escapeHtml(value).replaceAll("'", '&apos;')
}

function normalizeSiteUrl(value) {
  if (!value?.trim()) return ''

  const url = new URL(value.trim())
  const hostname = url.hostname.toLowerCase()

  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname === '127.0.0.1' ||
    hostname === '[::1]'
  ) {
    throw new Error(
      'VITE_SITE_URL must be an official HTTPS production URL, not localhost.',
    )
  }

  return url.origin
}

function upsertMeta(html, attribute, key, content) {
  const tag = `<meta ${attribute}="${escapeHtml(key)}" content="${escapeHtml(content)}" />`
  const pattern = new RegExp(
    `<meta\\s+${attribute}=["']${escapeHtml(key)}["'][^>]*>`,
    'i',
  )

  if (pattern.test(html)) return html.replace(pattern, tag)
  return html.replace('</head>', `  ${tag}\n  </head>`)
}

function upsertCanonical(html, canonicalUrl) {
  const pattern = /<link\s+rel=["']canonical["'][^>]*\/?>/i

  if (!canonicalUrl) return html.replace(pattern, '')

  const tag = `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
  return pattern.test(html)
    ? html.replace(pattern, tag)
    : html.replace('</head>', `  ${tag}\n  </head>`)
}

function createRouteHtml(template, route, metadata, siteUrl) {
  const pageUrl = siteUrl ? new URL(route, `${siteUrl}/`).href : ''
  const imageUrl = siteUrl ? `${siteUrl}${SOCIAL_IMAGE}` : SOCIAL_IMAGE
  let html = template.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(metadata.title)}</title>`,
  )

  html = upsertMeta(html, 'name', 'description', metadata.description)
  html = upsertMeta(
    html,
    'name',
    'robots',
    metadata.robots ?? 'index,follow',
  )
  html = upsertMeta(html, 'property', 'og:site_name', 'Ikatan Pecinta Alam Gema (IPAMA)')
  html = upsertMeta(html, 'property', 'og:title', metadata.title)
  html = upsertMeta(html, 'property', 'og:description', metadata.description)
  html = upsertMeta(html, 'property', 'og:type', metadata.type)
  html = upsertMeta(html, 'property', 'og:image', imageUrl)
  html = upsertMeta(
    html,
    'property',
    'og:image:alt',
    'Ilustrasi lanskap hutan pegunungan untuk Ikatan Pecinta Alam Gema.',
  )
  html = upsertMeta(html, 'name', 'twitter:card', 'summary_large_image')
  html = upsertMeta(html, 'name', 'twitter:title', metadata.title)
  html = upsertMeta(html, 'name', 'twitter:description', metadata.description)
  html = upsertMeta(html, 'name', 'twitter:image', imageUrl)
  html = pageUrl
    ? upsertMeta(html, 'property', 'og:url', pageUrl)
    : html.replace(/<meta\s+property=["']og:url["'][^>]*\/?>/i, '')

  return upsertCanonical(html, pageUrl)
}

export async function generateSeoFiles({
  outDir = path.join(projectRoot, 'dist'),
  siteUrl: configuredSiteUrl = '',
}) {
  const siteUrl = normalizeSiteUrl(configuredSiteUrl)
  const template = await readFile(path.join(outDir, 'index.html'), 'utf8')
  const lastModified = new Date().toISOString().slice(0, 10)

  for (const [route, metadata] of Object.entries(PUBLIC_PAGE_METADATA)) {
    const directory =
      route === '/' ? outDir : path.join(outDir, route.slice(1))
    const outputPath = path.join(directory, 'index.html')
    const html = createRouteHtml(template, route, metadata, siteUrl)

    await mkdir(directory, { recursive: true })
    await writeFile(outputPath, html)
  }

  const robots = ['User-agent: *', 'Allow: /']

  if (siteUrl) {
    robots.push(`Sitemap: ${siteUrl}/sitemap.xml`)
    const urls = Object.keys(PUBLIC_PAGE_METADATA)
      .map((route) => {
        const loc = new URL(route, `${siteUrl}/`).href
        return [
          '  <url>',
          `    <loc>${escapeXml(loc)}</loc>`,
          `    <lastmod>${lastModified}</lastmod>`,
          '  </url>',
        ].join('\n')
      })
      .join('\n')
    const sitemap = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      urls,
      '</urlset>',
      '',
    ].join('\n')

    await writeFile(path.join(outDir, 'sitemap.xml'), sitemap)
  } else {
    console.warn(
      'SEO: VITE_SITE_URL is not set; sitemap.xml is deferred until the official domain is configured.',
    )
  }

  await writeFile(path.join(outDir, 'robots.txt'), `${robots.join('\n')}\n`)
}
