const FALLBACK_CATEGORY = 'Kegiatan IPAMA'
const FALLBACK_CATEGORY_ID = 'kegiatan-ipama'

export function normalizeArticleContent(content) {
  if (!Array.isArray(content)) {
    throw new Error('Isi artikel harus berupa daftar blok yang valid.')
  }

  return content.map((block, index) => {
    if (!block || typeof block !== 'object') {
      throw new Error(`Blok isi artikel ke-${index + 1} tidak valid.`)
    }

    if (
      (block.type === 'paragraph' || block.type === 'heading') &&
      typeof block.text === 'string'
    ) {
      return { type: block.type, text: block.text }
    }

    if (
      block.type === 'list' &&
      Array.isArray(block.items) &&
      block.items.every((item) => typeof item === 'string')
    ) {
      return { type: 'list', items: block.items }
    }

    throw new Error(`Format blok isi artikel ke-${index + 1} tidak didukung.`)
  })
}

export function mapCmsArticle(row, legacyArticle, cmsMetadata = {}) {
  const articleMetadata =
    cmsMetadata.articleMetadataById?.get(row.id) ?? {}
  const articleAssignments =
    cmsMetadata.assignmentsByArticleId?.get(row.id) ?? []
  const categoryAssignments = cmsMetadata.assignmentsAvailable &&
    (articleAssignments.length > 0 || articleMetadata.legacy_key)
    ? articleAssignments
    : null
  const orderedAssignments = categoryAssignments
    ? [...categoryAssignments].sort((left, right) => left.sort_order - right.sort_order)
    : null
  const primaryAssignment = orderedAssignments?.find(
    (assignment) => assignment.is_primary,
  )
  const primaryCategory = primaryAssignment
    ? cmsMetadata.categoriesById?.get(primaryAssignment.category_id)
    : null
  const relatedCategories = orderedAssignments
    ? orderedAssignments
        .filter((assignment) => !assignment.is_primary)
        .map((assignment) =>
          cmsMetadata.categoriesById?.get(assignment.category_id)?.slug,
        )
        .filter(Boolean)
    : legacyArticle?.relatedCategories ?? []
  const articleRelations =
    cmsMetadata.relationsByArticleId?.get(row.id) ?? []
  const relatedRows = cmsMetadata.relationsAvailable &&
    (articleRelations.length > 0 || articleMetadata.legacy_key)
    ? articleRelations
    : null
  const relatedSlugs = relatedRows
    ? [...relatedRows]
        .sort((left, right) => left.sort_order - right.sort_order)
        .map((relation) => cmsMetadata.articlesById?.get(relation.related_article_id)?.slug)
        .filter(Boolean)
    : legacyArticle?.relatedSlugs ?? []

  return {
    ...legacyArticle,
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt ?? '',
    image: row.cover_image || legacyArticle?.image || '',
    imageAlt:
      articleMetadata.cover_image_alt ??
      legacyArticle?.imageAlt ??
      row.title,
    imageCredit:
      articleMetadata.cover_image_credit ??
      legacyArticle?.imageCredit ??
      'Dokumentasi IPAMA',
    imageCreditUrl:
      articleMetadata.cover_image_credit_url ??
      legacyArticle?.imageCreditUrl ??
      null,
    category: primaryCategory?.name ?? legacyArticle?.category ?? FALLBACK_CATEGORY,
    categoryId:
      primaryCategory?.slug ?? legacyArticle?.categoryId ?? FALLBACK_CATEGORY_ID,
    relatedCategories,
    keywords:
      articleMetadata.keywords ?? legacyArticle?.keywords ?? [],
    isFeatured:
      articleMetadata.is_featured ?? legacyArticle?.isFeatured ?? false,
    sortOrder:
      articleMetadata.sort_order ?? legacyArticle?.sortOrder ?? 0,
    relatedSlugs,
    seoTitle:
      articleMetadata.seo_title ?? legacyArticle?.seoTitle ?? null,
    seoDescription:
      articleMetadata.seo_description ??
      legacyArticle?.seoDescription ??
      null,
    archivedAt: articleMetadata.archived_at ?? row.archived_at ?? null,
    content: normalizeArticleContent(row.content),
    isPublished: row.is_published,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isCmsArticle: true,
  }
}

export function mergePublishedArticles(
  legacyArticles,
  cmsRows,
  legacyClaims = [],
  cmsMetadata = {},
) {
  const claimedLegacyKeys = new Set(
    (Array.isArray(legacyClaims) ? legacyClaims : [])
      .map((claim) => claim?.legacy_key)
      .filter((legacyKey) => typeof legacyKey === 'string'),
  )
  const legacyBySlug = new Map(
    legacyArticles.map((article) => [article.slug, article]),
  )
  const cmsArticles = cmsRows
    .filter(
      (row) =>
        row?.is_published === true &&
        !row.archived_at &&
        !cmsMetadata.articleMetadataById?.get(row.id)?.archived_at,
    )
    .map((row) => mapCmsArticle(row, legacyBySlug.get(row.slug), cmsMetadata))
    .sort((left, right) => {
      if (left.sortOrder !== right.sortOrder) {
        return left.sortOrder - right.sortOrder
      }

      return (
        new Date(right.publishedAt ?? 0) - new Date(left.publishedAt ?? 0)
      )
    })
  const cmsSlugs = new Set(cmsArticles.map((article) => article.slug))

  return [
    ...cmsArticles,
    ...legacyArticles.filter(
      (article) =>
        !claimedLegacyKeys.has(article.id) && !cmsSlugs.has(article.slug),
    ),
  ]
}

export function mergePublishedArticlesWithClaimsResult(
  legacyArticles,
  cmsRows,
  claimsResult,
  cmsMetadata = {},
) {
  const claimsError = claimsResult?.error ?? null
  // Unknown claims must not hide static content; published CMS slugs still deduplicate.
  const claims = claimsError ? [] : claimsResult?.data ?? []

  return {
    articles: mergePublishedArticles(
      legacyArticles,
      cmsRows,
      claims,
      cmsMetadata,
    ),
    error: claimsError,
  }
}
