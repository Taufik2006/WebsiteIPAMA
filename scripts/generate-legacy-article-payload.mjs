import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(scriptDirectory, '..')
const outputPath = path.join(
  projectRoot,
  'supabase/drafts/articles-legacy-import-payload.json',
)

function sourceCoverPath(image) {
  if (typeof image !== 'string' || !image.startsWith('/src/assets/')) {
    throw new Error(`Unexpected static cover image reference: ${image}`)
  }

  return image.slice(1)
}

export function buildLegacyArticlePayload({
  articles,
  articleCategories,
  pageMetadata,
}) {
  if (articles.length !== 6) {
    throw new Error(`Expected six static articles, found ${articles.length}.`)
  }

  const categories = articleCategories
    .filter((category) => category.id !== 'all')
    .map((category, sortOrder) => ({
      slug: category.id,
      name: category.label,
      sort_order: sortOrder,
    }))
  const categorySlugs = new Set(categories.map((category) => category.slug))
  const articleBySlug = new Map(articles.map((article) => [article.slug, article]))

  const payload = {
    version: 1,
    source: 'src/data/articlesData.js',
    articles: articles.map((article, sortOrder) => {
      const seo = pageMetadata[`/artikel/${article.slug}`]
      if (!seo) throw new Error(`Missing SEO metadata for slug "${article.slug}".`)
      if (!categorySlugs.has(article.categoryId)) {
        throw new Error(`Missing primary category "${article.categoryId}".`)
      }

      for (const relatedCategory of article.relatedCategories) {
        if (!categorySlugs.has(relatedCategory)) {
          throw new Error(`Missing related category "${relatedCategory}".`)
        }
      }

      for (const relatedSlug of article.relatedSlugs) {
        if (!articleBySlug.has(relatedSlug) || relatedSlug === article.slug) {
          throw new Error(`Invalid related article "${relatedSlug}" for "${article.slug}".`)
        }
      }

      return {
        legacy_key: article.id,
        title: article.title,
        slug: article.slug,
        excerpt: article.excerpt,
        content: article.content,
        cover_image: null,
        cover_image_path: null,
        cover_image_source_path: sourceCoverPath(article.image),
        cover_image_alt: article.imageAlt,
        cover_image_credit: article.imageCredit,
        cover_image_credit_url: article.imageCreditUrl,
        category_slug: article.categoryId,
        related_category_slugs: article.relatedCategories,
        keywords: article.keywords,
        is_featured: article.isFeatured ?? false,
        sort_order: sortOrder,
        related_slugs: article.relatedSlugs,
        seo_title: seo.title,
        seo_description: seo.description,
        is_published: true,
        published_at: null,
      }
    }),
    categories,
    category_assignments: articles.flatMap((article) => [
      {
        legacy_key: article.id,
        category_slug: article.categoryId,
        is_primary: true,
        sort_order: 0,
      },
      ...article.relatedCategories.map((categorySlug, index) => ({
        legacy_key: article.id,
        category_slug: categorySlug,
        is_primary: false,
        sort_order: index + 1,
      })),
    ]),
    relations: articles.flatMap((article) =>
      article.relatedSlugs.map((relatedSlug, index) => ({
        legacy_key: article.id,
        related_legacy_key: articleBySlug.get(relatedSlug).id,
        related_slug: relatedSlug,
        sort_order: index,
      })),
    ),
    claims: articles.map((article) => ({
      legacy_key: article.id,
      slug: article.slug,
    })),
  }

  validateLegacyArticlePayload(payload, {
    articles,
    articleCategories,
    pageMetadata,
  })
  return payload
}

export function validateLegacyArticlePayload(
  payload,
  { articles, articleCategories, pageMetadata },
) {
  assert.equal(payload.articles.length, 6)
  assert.equal(new Set(payload.articles.map((article) => article.legacy_key)).size, 6)
  assert.equal(new Set(payload.articles.map((article) => article.slug)).size, 6)
  assert.equal(payload.categories.length, 7)
  assert.equal(payload.category_assignments.length, 18)
  assert.equal(payload.relations.length, 18)
  assert.equal(payload.claims.length, 6)
  assert.equal(
    payload.articles.reduce((count, article) => count + article.content.length, 0),
    42,
  )

  assert.deepEqual(
    payload.categories,
    articleCategories
      .filter((category) => category.id !== 'all')
      .map((category, sortOrder) => ({
        slug: category.id,
        name: category.label,
        sort_order: sortOrder,
      })),
  )

  for (const [index, source] of articles.entries()) {
    const target = payload.articles[index]
    const seo = pageMetadata[`/artikel/${source.slug}`]

    assert.equal(
      target.content.length,
      7,
      `Expected seven content blocks for article "${source.id}".`,
    )
    assert.deepEqual(
      {
        legacy_key: target.legacy_key,
        title: target.title,
        slug: target.slug,
        excerpt: target.excerpt,
        content: target.content,
        cover_image_source_path: target.cover_image_source_path,
        cover_image_alt: target.cover_image_alt,
        cover_image_credit: target.cover_image_credit,
        cover_image_credit_url: target.cover_image_credit_url,
        category_slug: target.category_slug,
        related_category_slugs: target.related_category_slugs,
        keywords: target.keywords,
        is_featured: target.is_featured,
        sort_order: target.sort_order,
        related_slugs: target.related_slugs,
        seo_title: target.seo_title,
        seo_description: target.seo_description,
      },
      {
        legacy_key: source.id,
        title: source.title,
        slug: source.slug,
        excerpt: source.excerpt,
        content: source.content,
        cover_image_source_path: sourceCoverPath(source.image),
        cover_image_alt: source.imageAlt,
        cover_image_credit: source.imageCredit,
        cover_image_credit_url: source.imageCreditUrl,
        category_slug: source.categoryId,
        related_category_slugs: source.relatedCategories,
        keywords: source.keywords,
        is_featured: source.isFeatured ?? false,
        sort_order: index,
        related_slugs: source.relatedSlugs,
        seo_title: seo.title,
        seo_description: seo.description,
      },
      `Payload differs from static source for article "${source.id}".`,
    )
  }

  assert.deepEqual(
    payload.claims,
    articles.map((article) => ({
      legacy_key: article.id,
      slug: article.slug,
    })),
  )

  const expectedAssignments = articles.flatMap((article) => [
    {
      legacy_key: article.id,
      category_slug: article.categoryId,
      is_primary: true,
      sort_order: 0,
    },
    ...article.relatedCategories.map((categorySlug, index) => ({
      legacy_key: article.id,
      category_slug: categorySlug,
      is_primary: false,
      sort_order: index + 1,
    })),
  ])
  assert.deepEqual(payload.category_assignments, expectedAssignments)

  const articleBySlug = new Map(articles.map((article) => [article.slug, article]))
  const expectedRelations = articles.flatMap((article) =>
    article.relatedSlugs.map((relatedSlug, index) => ({
      legacy_key: article.id,
      related_legacy_key: articleBySlug.get(relatedSlug).id,
      related_slug: relatedSlug,
      sort_order: index,
    })),
  )
  assert.deepEqual(payload.relations, expectedRelations)
  return true
}

export async function loadLegacyArticlePayload() {
  const server = await createServer({
    appType: 'custom',
    logLevel: 'error',
    server: { middlewareMode: true },
  })

  try {
    const [{ articles, articleCategories }, { PUBLIC_PAGE_METADATA }] =
      await Promise.all([
        server.ssrLoadModule('/src/data/articlesData.js'),
        server.ssrLoadModule('/src/data/routeMetadata.js'),
      ])
    return buildLegacyArticlePayload({
      articles,
      articleCategories,
      pageMetadata: PUBLIC_PAGE_METADATA,
    })
  } finally {
    await server.close()
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const payload = await loadLegacyArticlePayload()
  await writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`)
  console.log(`Generated ${payload.articles.length} articles at ${path.relative(projectRoot, outputPath)}.`)
}
