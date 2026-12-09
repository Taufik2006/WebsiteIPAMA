const configuredSiteUrl = import.meta.env.VITE_SITE_URL?.trim()

export const SITE_URL = configuredSiteUrl
  ? new URL(configuredSiteUrl).origin
  : ''

export function getSitePageUrl(pathname) {
  const origin =
    SITE_URL ||
    (typeof window === 'undefined' ? '' : window.location.origin)

  return origin ? new URL(pathname, `${origin}/`).href : ''
}
