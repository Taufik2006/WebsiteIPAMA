import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { normalizePageContent } from '../lib/sitePages.js'

async function fetchPublishedPage(slug) {
  const { data, error } = await supabase
    .from('pages')
    .select('id,title,slug,description,content,is_published,updated_at')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle()

  if (error) throw error
  if (!data) return null

  return { ...data, content: normalizePageContent(data.content) }
}

function usePublishedPage(slug) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!slug) return undefined

    let active = true

    fetchPublishedPage(slug)
      .then((page) => {
        if (active) setResult({ slug, page, error: null })
      })
      .catch((error) => {
        if (active) setResult({ slug, page: null, error })
      })

    return () => {
      active = false
    }
  }, [slug])

  const resultIsCurrent = result?.slug === slug

  return {
    page: resultIsCurrent ? result.page : null,
    loading: Boolean(slug) && !resultIsCurrent,
    error: resultIsCurrent ? result.error : null,
  }
}

export default usePublishedPage
