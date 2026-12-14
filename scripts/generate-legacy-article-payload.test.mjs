import assert from 'node:assert/strict'
import { access } from 'node:fs/promises'
import path from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'
import { loadLegacyArticlePayload } from './generate-legacy-article-payload.mjs'

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)

describe('legacy article import payload', () => {
  it('preserves all static content and references existing cover files', async () => {
    const payload = await loadLegacyArticlePayload()

    assert.equal(payload.articles.length, 6)
    assert.equal(
      payload.articles.reduce((count, article) => count + article.content.length, 0),
      42,
    )

    for (const article of payload.articles) {
      assert.equal(article.content.length, 7, article.legacy_key)
      await access(path.join(projectRoot, article.cover_image_source_path))
      assert.equal(article.is_published, true)
      assert.equal(article.published_at, null)
    }

    assert.equal(payload.category_assignments.length, 18)
    assert.equal(payload.relations.length, 18)
    assert.equal(payload.claims.length, 6)
  })
})
