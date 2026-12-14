import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import {
  mergePublishedArticlesWithClaimsResult,
} from '../lib/articleContent.js'
import { articles as legacyArticles, articleCategories } from '../data/articlesData.js'

const PUBLIC_ARTICLE_COLUMNS =
  'id,title,slug,excerpt,cover_image,content,is_published,published_at,created_at,updated_at'
const ARTICLE_METADATA_COLUMNS =
  'id,legacy_key,cover_image_path,cover_image_alt,cover_image_credit,cover_image_credit_url,keywords,is_featured,sort_order,seo_title,seo_description,archived_at'

async function resolveQuery(query) {
  try {
    return await query
  } catch (error) {
    return { data: null, error }
  }
}

async function fetchLegacyClaims() {
  return resolveQuery(
    supabase.from('article_legacy_claims').select('legacy_key'),
  )
}

function groupBy(rows, key) {
  return rows.reduce((groups, row) => {
    const group = groups.get(row[key]) ?? []
    group.push(row)
    groups.set(row[key], group)
    return groups
  }, new Map())
}

function buildCategoryOptions(cmsCategories) {
  const categoriesBySlug = new Map(
    articleCategories
      .filter((category) => category.id !== 'all')
      .map((category, index) => [
        category.id,
        { id: category.id, label: category.label, sort_order: index },
      ]),
  )

  for (const category of cmsCategories) {
    categoriesBySlug.set(category.slug, {
      id: category.slug,
      label: category.name,
      sort_order: category.sort_order,
    })
  }

  return [
    { id: 'all', label: 'Semua kategori' },
    ...[...categoriesBySlug.values()].sort(
      (left, right) => left.sort_order - right.sort_order,
    ),
  ]
}

function combineErrors(results) {
  const errors = results.map((result) => result?.error).filter(Boolean)
  if (errors.length > 1) {
    return new AggregateError(errors, 'Sebagian data CMS artikel gagal dimuat.')
  }
  return errors[0] ?? null
}

function usePublishedArticles() {
  const [publishedArticles, setPublishedArticles] = useState([])
  const [categories, setCategories] = useState(() =>
    buildCategoryOptions([]),
  )
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true

    async function loadPublishedArticles() {
      try {
        const [articlesResult, claimsResult] = await Promise.all([
          resolveQuery(
            supabase
              .from('articles')
              .select(PUBLIC_ARTICLE_COLUMNS)
              .eq('is_published', true)
              .order('published_at', { ascending: false }),
          ),
          fetchLegacyClaims(),
        ])
        const cmsRows = articlesResult.error ? [] : articlesResult.data ?? []

        let metadataResult = { data: [], error: null }
        let categoriesResult = { data: [], error: null }
        let assignmentsResult = { data: [], error: null }
        let relationsResult = { data: [], error: null }

        if (cmsRows.length > 0) {
          const articleIds = cmsRows.map((article) => article.id)
          const [
            nextMetadataResult,
            nextCategoriesResult,
            nextAssignmentsResult,
            nextRelationsResult,
          ] = await Promise.all([
            resolveQuery(
              supabase
                .from('articles')
                .select(ARTICLE_METADATA_COLUMNS)
                .in('id', articleIds),
            ),
            resolveQuery(
              supabase
                .from('article_categories')
                .select('id,slug,name,sort_order')
                .order('sort_order', { ascending: true }),
            ),
            resolveQuery(
              supabase
                .from('article_category_assignments')
                .select('article_id,category_id,is_primary,sort_order')
                .order('sort_order', { ascending: true }),
            ),
            resolveQuery(
              supabase
                .from('article_relations')
                .select('article_id,related_article_id,sort_order')
                .order('sort_order', { ascending: true }),
            ),
          ])
          metadataResult = nextMetadataResult
          categoriesResult = nextCategoriesResult
          assignmentsResult = nextAssignmentsResult
          relationsResult = nextRelationsResult
        }

        if (active) {
          const cmsMetadata = {
            articleMetadataById: new Map(
              (metadataResult.data ?? []).map((metadata) => [
                metadata.id,
                metadata,
              ]),
            ),
            categoriesById: new Map(
              (categoriesResult.data ?? []).map((category) => [
                category.id,
                category,
              ]),
            ),
            assignmentsByArticleId: groupBy(
              assignmentsResult.data ?? [],
              'article_id',
            ),
            relationsByArticleId: groupBy(
              relationsResult.data ?? [],
              'article_id',
            ),
            articlesById: new Map(cmsRows.map((article) => [article.id, article])),
            assignmentsAvailable: !assignmentsResult.error,
            relationsAvailable: !relationsResult.error,
          }
          const result = mergePublishedArticlesWithClaimsResult(
            legacyArticles,
            cmsRows,
            claimsResult,
            cmsMetadata,
          )

          setPublishedArticles(result.articles)
          setCategories(buildCategoryOptions(categoriesResult.data ?? []))
          setError(
            combineErrors([
              articlesResult,
              claimsResult,
              metadataResult,
              categoriesResult,
              assignmentsResult,
              relationsResult,
            ]),
          )
        }
      } catch (loadError) {
        if (active) {
          setPublishedArticles(legacyArticles)
          setError(loadError)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadPublishedArticles()

    return () => {
      active = false
    }
  }, [])

  return { articles: publishedArticles, categories, loading, error }
}

export default usePublishedArticles
