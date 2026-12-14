import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, it } from 'node:test'
import {
  mergePublishedArticles,
  mergePublishedArticlesWithClaimsResult,
} from './articleContent.js'

const legacyArticles = [
  {
    id: 'legacy-one',
    slug: 'legacy-one',
    title: 'Legacy one',
    content: [],
  },
  {
    id: 'legacy-two',
    slug: 'legacy-two',
    title: 'Legacy two',
    content: [],
  },
]

function createCmsArticle(overrides = {}) {
  return {
    id: 'cms-article',
    slug: 'cms-article',
    title: 'CMS article',
    excerpt: 'CMS excerpt',
    content: [{ type: 'paragraph', text: 'CMS content' }],
    is_published: true,
    published_at: null,
    ...overrides,
  }
}

describe('mergePublishedArticles', () => {
  it('keeps all static articles when the CMS and claims are empty', () => {
    const result = mergePublishedArticles(legacyArticles, [], [])

    assert.deepEqual(result, legacyArticles)
  })

  it('uses a published CMS article instead of a duplicate static slug', () => {
    const result = mergePublishedArticles(
      legacyArticles,
      [createCmsArticle({ slug: 'legacy-one' })],
      [{ legacy_key: 'legacy-one' }],
    )

    assert.deepEqual(
      result.map((article) => article.id),
      ['cms-article', 'legacy-two'],
    )
    assert.equal(result[0].isCmsArticle, true)
  })

  it('suppresses a claimed static article when its CMS record is a draft', () => {
    const result = mergePublishedArticles(
      legacyArticles,
      [createCmsArticle({ slug: 'legacy-one', is_published: false })],
      [{ legacy_key: 'legacy-one' }],
    )

    assert.deepEqual(
      result.map((article) => article.id),
      ['legacy-two'],
    )
  })

  it('suppresses a claimed static article when its CMS record is archived', () => {
    const result = mergePublishedArticles(
      legacyArticles,
      [
        createCmsArticle({
          slug: 'legacy-one',
          is_published: false,
          archived_at: '2026-12-14T00:00:00Z',
        }),
      ],
      [{ legacy_key: 'legacy-one' }],
    )

    assert.deepEqual(
      result.map((article) => article.id),
      ['legacy-two'],
    )
  })

  it('keeps static articles without a matching legacy claim', () => {
    const result = mergePublishedArticles(
      legacyArticles,
      [],
      [{ legacy_key: 'some-other-article' }],
    )

    assert.deepEqual(result, legacyArticles)
  })

  it('retains the static fallback and reports a claims-query failure', () => {
    const queryError = new Error('Claims query failed')
    const result = mergePublishedArticlesWithClaimsResult(
      legacyArticles,
      [createCmsArticle()],
      { data: null, error: queryError },
    )

    assert.strictEqual(result.error, queryError)
    assert.deepEqual(
      result.articles.map((article) => article.id),
      ['cms-article', 'legacy-one', 'legacy-two'],
    )
  })

  it('maps CMS metadata, category assignments, and related articles for public pages', () => {
    const cmsMetadata = {
      articleMetadataById: new Map([
        [
          'cms-article',
          {
            legacy_key: 'legacy-one',
            cover_image_alt: 'CMS alt text',
            cover_image_credit: 'CMS photo credit',
            cover_image_credit_url: 'https://example.test/credit',
            keywords: ['cms', 'metadata'],
            is_featured: true,
            sort_order: 2,
            seo_title: 'CMS SEO title',
            seo_description: 'CMS SEO description',
          },
        ],
      ]),
      categoriesById: new Map([
        ['primary-category', { slug: 'cms-category', name: 'CMS Category' }],
        ['related-category', { slug: 'related-category', name: 'Related' }],
      ]),
      assignmentsByArticleId: new Map([
        [
          'cms-article',
          [
            {
              category_id: 'primary-category',
              is_primary: true,
              sort_order: 0,
            },
            {
              category_id: 'related-category',
              is_primary: false,
              sort_order: 1,
            },
          ],
        ],
      ]),
      relationsByArticleId: new Map([
        [
          'cms-article',
          [
            {
              related_article_id: 'related-article',
              sort_order: 0,
            },
          ],
        ],
      ]),
      articlesById: new Map([
        ['related-article', { slug: 'related-cms-slug' }],
      ]),
      assignmentsAvailable: true,
      relationsAvailable: true,
    }

    const [article] = mergePublishedArticles(
      legacyArticles,
      [createCmsArticle({ slug: 'legacy-one' })],
      [{ legacy_key: 'legacy-one' }],
      cmsMetadata,
    )

    assert.equal(article.category, 'CMS Category')
    assert.equal(article.categoryId, 'cms-category')
    assert.deepEqual(article.relatedCategories, ['related-category'])
    assert.deepEqual(article.relatedSlugs, ['related-cms-slug'])
    assert.deepEqual(article.keywords, ['cms', 'metadata'])
    assert.equal(article.imageAlt, 'CMS alt text')
    assert.equal(article.imageCredit, 'CMS photo credit')
    assert.equal(article.imageCreditUrl, 'https://example.test/credit')
    assert.equal(article.isFeatured, true)
    assert.equal(article.sortOrder, 2)
    assert.equal(article.seoTitle, 'CMS SEO title')
    assert.equal(article.seoDescription, 'CMS SEO description')
  })

  it('does not publish an article whose CMS metadata marks it archived', () => {
    const result = mergePublishedArticles(
      legacyArticles,
      [createCmsArticle({ slug: 'legacy-one' })],
      [{ legacy_key: 'legacy-one' }],
      {
        articleMetadataById: new Map([
          ['cms-article', { legacy_key: 'legacy-one', archived_at: '2026-12-14' }],
        ]),
      },
    )

    assert.deepEqual(
      result.map((article) => article.id),
      ['legacy-two'],
    )
  })
})

describe('legacy article import manifest', () => {
  it('matches all static article IDs to the import legacy keys', async () => {
    const articlesSource = await readFile(
      new URL('../data/articlesData.js', import.meta.url),
      'utf8',
    )
    const importPlan = await readFile(
      new URL('../../supabase/drafts/articles-legacy-import-plan.md', import.meta.url),
      'utf8',
    )
    const manifestStart = importPlan.indexOf('## 3. Manifest artikel statis')
    assert.notEqual(manifestStart, -1, 'Import plan must contain the article manifest')
    const nextSection = importPlan.indexOf('\n## ', manifestStart + 1)
    const manifest = importPlan.slice(
      manifestStart,
      nextSection === -1 ? undefined : nextSection,
    )
    const staticIds = [
      ...articlesSource.matchAll(/^ {4}id: '([^']+)',$/gm),
    ].map((match) => match[1])
    const manifestLegacyKeys = [
      ...manifest.matchAll(/^\|\s*\d+\s*\|\s*`([^`]+)`\s*\|/gm),
    ].map((match) => match[1])

    assert.equal(staticIds.length, 6)
    assert.deepEqual(manifestLegacyKeys, staticIds)
    assert.deepEqual(
      mergePublishedArticles(
        staticIds.map((id, index) => ({
          id,
          slug: `legacy-slug-${index}`,
          content: [],
        })),
        [],
        manifestLegacyKeys.map((legacy_key) => ({ legacy_key })),
      ),
      [],
    )
  })
})
