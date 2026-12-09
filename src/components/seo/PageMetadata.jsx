import { useEffect } from 'react'
import { SITE_URL, getSitePageUrl } from '../../config/site.js'
import { SITE_NAME, SOCIAL_IMAGE } from '../../data/routeMetadata.js'

function upsertMetaTag(attribute, key, content) {
  let element = document.head.querySelector(
    `meta[${attribute}="${key}"]`,
  )

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.append(element)
  }

  element.setAttribute('content', content)
}

function removeMetaTag(attribute, key) {
  document.head
    .querySelector(`meta[${attribute}="${key}"]`)
    ?.remove()
}

function PageMetadata({ metadata, pathname }) {
  const pageUrl = getSitePageUrl(pathname)
  const imageUrl = getSitePageUrl(SOCIAL_IMAGE)
  const robots = metadata.robots ?? 'index,follow'

  useEffect(() => {
    document.title = metadata.title
    upsertMetaTag('name', 'description', metadata.description)
    upsertMetaTag('name', 'robots', robots)
    upsertMetaTag('property', 'og:site_name', SITE_NAME)
    upsertMetaTag('property', 'og:title', metadata.title)
    upsertMetaTag('property', 'og:description', metadata.description)
    upsertMetaTag('property', 'og:type', metadata.type)
    upsertMetaTag(
      'property',
      'og:image:alt',
      'Ilustrasi lanskap hutan pegunungan untuk Ikatan Pecinta Alam Gema.',
    )
    upsertMetaTag('name', 'twitter:card', 'summary_large_image')
    upsertMetaTag('name', 'twitter:title', metadata.title)
    upsertMetaTag('name', 'twitter:description', metadata.description)
    upsertMetaTag(
      'name',
      'twitter:image:alt',
      'Ilustrasi lanskap hutan pegunungan untuk Ikatan Pecinta Alam Gema.',
    )

    if (pageUrl) {
      upsertMetaTag('property', 'og:url', pageUrl)
    } else {
      removeMetaTag('property', 'og:url')
    }

    if (imageUrl) {
      upsertMetaTag('property', 'og:image', imageUrl)
      upsertMetaTag('name', 'twitter:image', imageUrl)
    }

    const canonical = document.head.querySelector(
      'link[rel="canonical"]',
    )
    if (SITE_URL && pageUrl) {
      const element = canonical ?? document.createElement('link')
      element.setAttribute('rel', 'canonical')
      element.setAttribute('href', pageUrl)
      if (!canonical) document.head.append(element)
    } else {
      canonical?.remove()
    }
  }, [imageUrl, metadata, pageUrl, robots])

  return null
}

export default PageMetadata
