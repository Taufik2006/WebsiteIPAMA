import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'
import { normalizeArticleContent } from '../../lib/articleContent.js'
import './AdminArticles.css'

const ALLOWED_COVER_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
])

function createEmptyForm() {
  return {
    title: '',
    slug: '',
    excerpt: '',
    cover_image: '',
    cover_image_path: '',
    cover_image_alt: '',
    cover_image_credit: '',
    cover_image_credit_url: '',
    primaryCategoryId: '',
    relatedCategoryIds: [],
    relatedArticleIds: [],
    keywordsText: '',
    is_featured: false,
    sort_order: 0,
    seo_title: '',
    seo_description: '',
    content: [{ type: 'paragraph', text: '' }],
  }
}

function slugify(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('id')
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function cleanContent(blocks) {
  return normalizeArticleContent(blocks)
    .map((block) =>
      block.type === 'list'
        ? {
            type: 'list',
            items: block.items.map((item) => item.trim()).filter(Boolean),
          }
        : { type: block.type, text: block.text.trim() },
    )
    .filter((block) =>
      block.type === 'list'
        ? block.items.length > 0
        : block.text.length > 0,
    )
}

function AdminArticleFormPage() {
  const { articleId } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(articleId)
  const [form, setForm] = useState(createEmptyForm)
  const [originalArticle, setOriginalArticle] = useState(null)
  const [categories, setCategories] = useState([])
  const [relatedArticleOptions, setRelatedArticleOptions] = useState([])
  const [originalCategoryIds, setOriginalCategoryIds] = useState([])
  const [originalRelatedArticleIds, setOriginalRelatedArticleIds] = useState([])
  const [coverFile, setCoverFile] = useState(null)
  const [failedCoverPreview, setFailedCoverPreview] = useState('')
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false)
  const [loading, setLoading] = useState(isEditing)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fileError, setFileError] = useState('')

  const coverPreview = useMemo(() => {
    if (coverFile) return URL.createObjectURL(coverFile)
    if (form.cover_image_path) {
      return supabase.storage
        .from('ipama-media')
        .getPublicUrl(form.cover_image_path)
        .data.publicUrl
    }

    return form.cover_image
  }, [coverFile, form.cover_image, form.cover_image_path])

  useEffect(
    () => () => {
      if (coverFile && coverPreview) URL.revokeObjectURL(coverPreview)
    },
    [coverFile, coverPreview],
  )

  useEffect(() => {
    let active = true

    async function loadFormData() {
      setLoading(true)
      setError('')

      try {
        const categoryQuery = supabase
          .from('article_categories')
          .select('id,slug,name,sort_order')
          .order('sort_order', { ascending: true })
        let relatedArticleQuery = supabase
          .from('articles')
          .select('id,title,slug,is_published,archived_at')
          .order('title', { ascending: true })
        if (articleId) relatedArticleQuery = relatedArticleQuery.neq('id', articleId)

        const articleQuery = articleId
          ? supabase
              .from('articles')
              .select('*')
              .eq('id', articleId)
              .single()
          : Promise.resolve({ data: null, error: null })
        const categoryAssignmentQuery = articleId
          ? supabase
              .from('article_category_assignments')
              .select('category_id,is_primary,sort_order')
              .eq('article_id', articleId)
              .order('sort_order', { ascending: true })
          : Promise.resolve({ data: [], error: null })
        const relationQuery = articleId
          ? supabase
              .from('article_relations')
              .select('related_article_id,sort_order')
              .eq('article_id', articleId)
              .order('sort_order', { ascending: true })
          : Promise.resolve({ data: [], error: null })
        const [
          categoriesResult,
          relatedArticlesResult,
          articleResult,
          assignmentsResult,
          relationsResult,
        ] = await Promise.all([
          categoryQuery,
          relatedArticleQuery,
          articleQuery,
          categoryAssignmentQuery,
          relationQuery,
        ])

        for (const result of [
          categoriesResult,
          relatedArticlesResult,
          articleResult,
          assignmentsResult,
          relationsResult,
        ]) {
          if (result.error) throw result.error
        }

        const article = articleResult.data
        const assignments = assignmentsResult.data ?? []
        const relations = relationsResult.data ?? []

        if (active) {
          setCategories(categoriesResult.data ?? [])
          setRelatedArticleOptions(relatedArticlesResult.data ?? [])
          setOriginalCategoryIds(assignments.map((item) => item.category_id))
          setOriginalRelatedArticleIds(
            relations.map((item) => item.related_article_id),
          )

          if (article) {
            setOriginalArticle(article)
            setForm({
              title: article.title ?? '',
              slug: article.slug ?? '',
              excerpt: article.excerpt ?? '',
              cover_image: article.cover_image ?? '',
              cover_image_path: article.cover_image_path ?? '',
              cover_image_alt: article.cover_image_alt ?? '',
              cover_image_credit: article.cover_image_credit ?? '',
              cover_image_credit_url: article.cover_image_credit_url ?? '',
              primaryCategoryId:
                assignments.find((item) => item.is_primary)?.category_id ?? '',
              relatedCategoryIds: assignments
                .filter((item) => !item.is_primary)
                .sort((left, right) => left.sort_order - right.sort_order)
                .map((item) => item.category_id),
              relatedArticleIds: relations
                .sort((left, right) => left.sort_order - right.sort_order)
                .map((item) => item.related_article_id),
              keywordsText: (article.keywords ?? []).join('\n'),
              is_featured: article.is_featured ?? false,
              sort_order: article.sort_order ?? 0,
              seo_title: article.seo_title ?? '',
              seo_description: article.seo_description ?? '',
              content: normalizeArticleContent(article.content),
            })
            setSlugManuallyEdited(true)
          } else {
            setOriginalArticle(null)
            setForm(createEmptyForm())
            setSlugManuallyEdited(false)
          }
        }
      } catch (loadError) {
        if (active) {
          setError(loadError.message || 'Data CMS artikel gagal dimuat.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadFormData()

    return () => {
      active = false
    }
  }, [articleId])

  function updateBlock(index, update) {
    setForm((current) => ({
      ...current,
      content: current.content.map((block, blockIndex) =>
        blockIndex === index ? update(block) : block,
      ),
    }))
  }

  function addBlock(type) {
    const block =
      type === 'list'
        ? { type: 'list', items: [''] }
        : { type, text: '' }

    setForm((current) => ({
      ...current,
      content: [...current.content, block],
    }))
  }

  async function uploadCover(file) {
    const extension =
      file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') ||
      'image'
    const path = `articles/${crypto.randomUUID()}.${extension}`
    const { data, error: uploadError } = await supabase.storage
      .from('ipama-media')
      .upload(path, file, {
        cacheControl: '3600',
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) throw uploadError

    const { data: publicUrlData } = supabase.storage
      .from('ipama-media')
      .getPublicUrl(data.path)

    return { path: data.path, url: publicUrlData.publicUrl }
  }

  async function handleSubmit(event, publish) {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    let uploadedPath = ''
    let savedArticleId = ''

    try {
      const title = form.title.trim()
      const slug = form.slug.trim()
      const excerpt = form.excerpt.trim()
      const content = cleanContent(form.content)

      if (!title) throw new Error('Judul artikel wajib diisi.')
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        throw new Error('Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.')
      }
      if (!excerpt) throw new Error('Ringkasan artikel wajib diisi.')
      if (content.length === 0) {
        throw new Error('Isi artikel harus memiliki minimal satu blok yang berisi teks.')
      }

      const availableCategoryIds = new Set(
        categories.map((category) => category.id),
      )
      if (
        !form.primaryCategoryId ||
        !availableCategoryIds.has(form.primaryCategoryId)
      ) {
        throw new Error('Pilih kategori utama yang masih tersedia.')
      }

      if (
        form.relatedCategoryIds.some(
          (categoryId) =>
            !availableCategoryIds.has(categoryId) ||
            categoryId === form.primaryCategoryId,
        )
      ) {
        throw new Error(
          'Salah satu kategori terkait sudah tidak tersedia atau sama dengan kategori utama. Periksa kembali pilihan kategori.',
        )
      }

      const availableRelatedArticleIds = new Set(
        relatedArticleOptions.map((article) => article.id),
      )
      if (
        form.relatedArticleIds.some(
          (relatedId) =>
            relatedId === articleId ||
            !availableRelatedArticleIds.has(relatedId),
        )
      ) {
        throw new Error(
          'Salah satu artikel terkait sudah tidak tersedia. Periksa kembali pilihan relasi.',
        )
      }

      const sortOrder = Number(form.sort_order)
      if (!Number.isInteger(sortOrder) || sortOrder < 0) {
        throw new Error('Urutan tampil harus berupa bilangan bulat nol atau lebih.')
      }

      let slugQuery = supabase
        .from('articles')
        .select('id')
        .eq('slug', slug)

      if (articleId) slugQuery = slugQuery.neq('id', articleId)

      const { data: existingSlug, error: slugError } = await slugQuery
        .limit(1)
        .maybeSingle()

      if (slugError) throw slugError
      if (existingSlug) {
        throw new Error('Slug tersebut sudah digunakan artikel lain.')
      }

      let coverImage = form.cover_image.trim()
      let coverImagePath = form.cover_image_path.trim()
      if (coverFile) {
        const uploaded = await uploadCover(coverFile)
        uploadedPath = uploaded.path
        coverImage = uploaded.url
        coverImagePath = uploaded.path
      }

      const now = new Date().toISOString()
      const wasPublished = originalArticle?.is_published
      const keywords = [
        ...new Set(
          form.keywordsText
            .split(/[\n,]/)
            .map((keyword) => keyword.trim())
            .filter(Boolean),
        ),
      ]
      const payload = {
        title,
        slug,
        excerpt,
        cover_image: coverImage || null,
        cover_image_path: coverImagePath || null,
        cover_image_alt: form.cover_image_alt.trim() || null,
        cover_image_credit: form.cover_image_credit.trim() || null,
        cover_image_credit_url: form.cover_image_credit_url.trim() || null,
        keywords,
        is_featured: form.is_featured,
        sort_order: sortOrder,
        seo_title: form.seo_title.trim() || null,
        seo_description: form.seo_description.trim() || null,
        content,
        is_published: publish,
        published_at: publish
          ? wasPublished && originalArticle.published_at
            ? originalArticle.published_at
            : now
          : null,
        archived_at: publish ? null : originalArticle?.archived_at ?? null,
        archived_was_published: publish
          ? null
          : originalArticle?.archived_was_published ?? null,
        updated_at: now,
      }

      const result = articleId
        ? await supabase
            .from('articles')
            .update(payload)
            .eq('id', articleId)
            .select('id')
            .single()
        : await supabase.from('articles').insert(payload).select('id').single()

      if (result.error) throw result.error
      savedArticleId = result.data.id

      const categoryIds = [
        form.primaryCategoryId,
        ...form.relatedCategoryIds.filter(
          (categoryId) => categoryId !== form.primaryCategoryId,
        ),
      ]
      const categoryAssignments = [...new Set(categoryIds)].map(
        (categoryId, index) => ({
          article_id: savedArticleId,
          category_id: categoryId,
          is_primary: categoryId === form.primaryCategoryId,
          sort_order: index,
        }),
      )
      const relatedArticleIds = [...new Set(form.relatedArticleIds)].filter(
        (relatedId) => relatedId !== savedArticleId,
      )
      const articleRelations = relatedArticleIds.map(
        (relatedId, index) => ({
          article_id: savedArticleId,
          related_article_id: relatedId,
          sort_order: index,
        }),
      )

      const { error: primaryResetError } = await supabase
        .from('article_category_assignments')
        .update({ is_primary: false })
        .eq('article_id', savedArticleId)
        .eq('is_primary', true)
      if (primaryResetError) throw primaryResetError

      if (categoryAssignments.length > 0) {
        const { error: categorySaveError } = await supabase
          .from('article_category_assignments')
          .upsert(categoryAssignments, { onConflict: 'article_id,category_id' })
        if (categorySaveError) throw categorySaveError
      }

      const categoriesToRemove = originalCategoryIds.filter(
        (categoryId) => !categoryIds.includes(categoryId),
      )
      for (const categoryId of categoriesToRemove) {
        const { error: categoryDeleteError } = await supabase
          .from('article_category_assignments')
          .delete()
          .eq('article_id', savedArticleId)
          .eq('category_id', categoryId)
        if (categoryDeleteError) throw categoryDeleteError
      }

      if (articleRelations.length > 0) {
        const { error: relationSaveError } = await supabase
          .from('article_relations')
          .upsert(articleRelations, { onConflict: 'article_id,related_article_id' })
        if (relationSaveError) throw relationSaveError
      }

      const relationsToRemove = originalRelatedArticleIds.filter(
        (relatedId) => !relatedArticleIds.includes(relatedId),
      )
      for (const relatedId of relationsToRemove) {
        const { error: relationDeleteError } = await supabase
          .from('article_relations')
          .delete()
          .eq('article_id', savedArticleId)
          .eq('related_article_id', relatedId)
        if (relationDeleteError) throw relationDeleteError
      }

      navigate('/admin/articles', {
        replace: true,
        state: {
          notice: publish
            ? 'Artikel berhasil diterbitkan.'
            : 'Draft artikel berhasil disimpan.',
        },
      })
    } catch (saveError) {
      let message = saveError.message || 'Artikel gagal disimpan.'

      if (savedArticleId) {
        navigate('/admin/articles', {
          replace: true,
          state: {
            error: `Data artikel dasar berhasil disimpan, tetapi metadata kategori/relasi gagal diperbarui dan mungkin hanya tersimpan sebagian. Periksa kembali artikel sebelum menganggap perubahan selesai: ${message}`,
          },
        })
        return
      }

      if (uploadedPath) {
        const { error: cleanupError } = await supabase.storage
          .from('ipama-media')
          .remove([uploadedPath])

        if (cleanupError) {
          message += ` File sampul yang belum tersimpan juga gagal dibersihkan: ${cleanupError.message}`
        }
      }

      setError(message)
    } finally {
      setSubmitting(false)
    }
  }

  function handleCoverChange(event) {
    const file = event.target.files?.[0]
    setFileError('')
    if (!file) return

    if (!ALLOWED_COVER_TYPES.has(file.type)) {
      setCoverFile(null)
      setFileError('Gunakan gambar JPEG, PNG, WebP, atau AVIF.')
      event.target.value = ''
      return
    }

    setCoverFile(file)
  }

  if (loading) {
    return (
      <main className="admin-article-form admin-dashboard__main" aria-live="polite">
        Memuat artikel…
      </main>
    )
  }

  if (isEditing && error && !originalArticle) {
    return (
      <main className="admin-article-form admin-dashboard__main">
        <Link className="admin-articles__back" to="/admin/articles">
          ← Kembali ke artikel
        </Link>
        <p className="admin-articles__error" role="alert">{error}</p>
      </main>
    )
  }

  return (
    <main className="admin-article-form admin-dashboard__main">
      <div className="admin-articles__topline">
        <Link className="admin-articles__back" to="/admin/articles">
          ← Kembali ke artikel
        </Link>
      </div>

      <div className="admin-article-form__heading">
        <p className="admin-dashboard__eyebrow">IPAMA / Artikel</p>
        <h1>{isEditing ? 'Edit artikel' : 'Tambah artikel'}</h1>
        {originalArticle && (
          <span
            className={`admin-articles__status${originalArticle.is_published ? ' is-published' : ' is-draft'}`}
          >
            {originalArticle.is_published ? 'Published' : 'Draft'}
          </span>
        )}
      </div>

      <form
        className="admin-article-form__form"
        onSubmit={(event) =>
          void handleSubmit(event, event.nativeEvent.submitter?.value === 'publish')
        }
      >
        <div className="admin-article-form__main">
          <label className="admin-article-form__field">
            Judul artikel
            <input
              maxLength={180}
              onChange={(event) => {
                const title = event.target.value
                setForm((current) => ({
                  ...current,
                  title,
                  slug: slugManuallyEdited ? current.slug : slugify(title),
                }))
              }}
              required
              value={form.title}
            />
          </label>

          <label className="admin-article-form__field">
            Slug URL
            <span className="admin-article-form__slug">
              <span>/artikel/</span>
              <input
                onChange={(event) => {
                  setSlugManuallyEdited(true)
                  setForm((current) => ({
                    ...current,
                    slug: slugify(event.target.value),
                  }))
                }}
                required
                value={form.slug}
              />
            </span>
          </label>

          <label className="admin-article-form__field">
            Ringkasan artikel
            <textarea
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  excerpt: event.target.value,
                }))
              }
              required
              rows={3}
              value={form.excerpt}
            />
          </label>

          <section className="admin-article-form__content" aria-labelledby="admin-category-title">
            <div className="admin-article-form__section-heading">
              <div>
                <h2 id="admin-category-title">Kategori dan relasi</h2>
                <p>Pilih kategori utama, kategori terkait, dan artikel lanjutan.</p>
              </div>
            </div>
            {categories.length === 0 ? (
              <p className="admin-articles__error" role="status">
                Kategori belum tersedia. Jalankan migrasi CMS yang disetujui dan
                siapkan kategori sebelum menyimpan artikel.
              </p>
            ) : (
              <>
                <label className="admin-article-form__field">
                  Kategori utama
                  <select
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        primaryCategoryId: event.target.value,
                        relatedCategoryIds: current.relatedCategoryIds.filter(
                          (categoryId) => categoryId !== event.target.value,
                        ),
                      }))
                    }
                    required
                    value={form.primaryCategoryId}
                  >
                    <option value="">Pilih kategori utama</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>

                <fieldset className="admin-article-form__field">
                  <legend>Kategori terkait</legend>
                  {categories
                    .filter((category) => category.id !== form.primaryCategoryId)
                    .map((category) => (
                      <label key={category.id}>
                        <input
                          checked={form.relatedCategoryIds.includes(category.id)}
                          onChange={(event) =>
                            setForm((current) => ({
                              ...current,
                              relatedCategoryIds: event.target.checked
                                ? [...current.relatedCategoryIds, category.id]
                                : current.relatedCategoryIds.filter(
                                    (categoryId) => categoryId !== category.id,
                                  ),
                            }))
                          }
                          type="checkbox"
                        />
                        {category.name}
                      </label>
                    ))}
                </fieldset>
              </>
            )}

            <fieldset className="admin-article-form__field">
              <legend>Artikel terkait</legend>
              {relatedArticleOptions.length === 0 ? (
                <p>Belum ada artikel CMS lain untuk dihubungkan.</p>
              ) : (
                relatedArticleOptions.map((article) => (
                  <label key={article.id}>
                    <input
                      checked={form.relatedArticleIds.includes(article.id)}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          relatedArticleIds: event.target.checked
                            ? [...current.relatedArticleIds, article.id]
                            : current.relatedArticleIds.filter(
                                (articleId) => articleId !== article.id,
                              ),
                        }))
                      }
                      type="checkbox"
                    />
                    {article.title}
                    {!article.is_published && ' (draft/arsip)'}
                  </label>
                ))
              )}
            </fieldset>
          </section>

          <section className="admin-article-form__content" aria-labelledby="admin-metadata-title">
            <div className="admin-article-form__section-heading">
              <div>
                <h2 id="admin-metadata-title">Metadata publikasi dan SEO</h2>
                <p>Atur penemuan, urutan, dan metadata mesin pencari.</p>
              </div>
            </div>

            <label className="admin-article-form__field">
              Kata kunci
              <textarea
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    keywordsText: event.target.value,
                  }))
                }
                placeholder="Satu kata kunci per baris atau pisahkan dengan koma"
                rows={3}
                value={form.keywordsText}
              />
            </label>

            <label className="admin-article-form__field">
              Urutan tampil
              <input
                min="0"
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    sort_order: event.target.value,
                  }))
                }
                step="1"
                type="number"
                value={form.sort_order}
              />
            </label>

            <label className="admin-article-form__field">
              <input
                checked={form.is_featured}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    is_featured: event.target.checked,
                  }))
                }
                type="checkbox"
              />
              Tampilkan sebagai artikel pilihan
            </label>

            <label className="admin-article-form__field">
              Judul SEO
              <input
                maxLength={180}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    seo_title: event.target.value,
                  }))
                }
                value={form.seo_title}
              />
            </label>

            <label className="admin-article-form__field">
              Deskripsi SEO
              <textarea
                maxLength={320}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    seo_description: event.target.value,
                  }))
                }
                rows={3}
                value={form.seo_description}
              />
            </label>
          </section>

          <section className="admin-article-form__content" aria-labelledby="admin-content-title">
            <div className="admin-article-form__section-heading">
              <div>
                <h2 id="admin-content-title">Isi artikel</h2>
                <p>Gunakan paragraf, subjudul, dan daftar yang sama dengan artikel website.</p>
              </div>
            </div>

            <div className="admin-article-form__blocks">
              {form.content.map((block, index) => (
                <fieldset className="admin-article-form__block" key={index}>
                  <div className="admin-article-form__block-heading">
                    <label className="admin-article-form__field">
                      Jenis blok
                      <select
                        onChange={(event) => {
                          const type = event.target.value
                          updateBlock(
                            index,
                            type === 'list'
                              ? () => ({ type, items: [''] })
                              : () => ({ type, text: '' }),
                          )
                        }}
                        value={block.type}
                      >
                        <option value="paragraph">Paragraf</option>
                        <option value="heading">Subjudul</option>
                        <option value="list">Daftar poin</option>
                      </select>
                    </label>
                    <button
                      aria-label={`Hapus blok ${index + 1}`}
                      className="admin-articles__action is-danger"
                      disabled={form.content.length === 1}
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          content: current.content.filter(
                            (_item, blockIndex) => blockIndex !== index,
                          ),
                        }))
                      }
                      type="button"
                    >
                      Hapus blok
                    </button>
                  </div>

                  {block.type === 'list' ? (
                    <label className="admin-article-form__field">
                      Satu poin per baris
                      <textarea
                        onChange={(event) =>
                          updateBlock(index, (current) => ({
                            ...current,
                            items: event.target.value.split('\n'),
                          }))
                        }
                        rows={4}
                        value={block.items.join('\n')}
                      />
                    </label>
                  ) : (
                    <label className="admin-article-form__field">
                      {block.type === 'heading' ? 'Subjudul' : 'Teks paragraf'}
                      <textarea
                        onChange={(event) =>
                          updateBlock(index, (current) => ({
                            ...current,
                            text: event.target.value,
                          }))
                        }
                        rows={block.type === 'heading' ? 2 : 5}
                        value={block.text}
                      />
                    </label>
                  )}
                </fieldset>
              ))}
            </div>

            <div className="admin-article-form__add-blocks">
              <button onClick={() => addBlock('paragraph')} type="button">
                + Paragraf
              </button>
              <button onClick={() => addBlock('heading')} type="button">
                + Subjudul
              </button>
              <button onClick={() => addBlock('list')} type="button">
                + Daftar poin
              </button>
            </div>
          </section>
        </div>

        <aside className="admin-article-form__sidebar">
          <section className="admin-article-form__cover">
            <h2>Foto sampul</h2>
            <p>JPEG, PNG, WebP, atau AVIF.</p>
            {coverPreview && coverPreview !== failedCoverPreview ? (
              <img
                alt="Preview foto sampul artikel"
                className="admin-article-form__cover-preview"
                onError={() => setFailedCoverPreview(coverPreview)}
                src={coverPreview}
              />
            ) : (
              <div className="admin-article-form__cover-empty">
                {coverPreview
                  ? 'Foto sampul gagal dimuat. Pilih foto lain atau periksa kembali akses gambar.'
                  : 'Preview foto akan tampil di sini.'}
              </div>
            )}
            <label className="admin-article-form__file">
              Pilih foto
              <input
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleCoverChange}
                type="file"
              />
            </label>
            {coverFile && (
              <button
                className="admin-article-form__remove-file"
                onClick={() => setCoverFile(null)}
                type="button"
              >
                Batalkan pilihan foto
              </button>
            )}
            {fileError && (
              <p className="admin-articles__error" role="alert">{fileError}</p>
            )}
            <label className="admin-article-form__field">
              Teks alternatif foto
              <input
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    cover_image_alt: event.target.value,
                  }))
                }
                value={form.cover_image_alt}
              />
            </label>
            <label className="admin-article-form__field">
              Kredit foto
              <input
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    cover_image_credit: event.target.value,
                  }))
                }
                value={form.cover_image_credit}
              />
            </label>
            <label className="admin-article-form__field">
              URL kredit foto
              <input
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    cover_image_credit_url: event.target.value,
                  }))
                }
                type="url"
                value={form.cover_image_credit_url}
              />
            </label>
          </section>

          <div className="admin-article-form__actions">
            {error && (
              <p className="admin-articles__error" role="alert">{error}</p>
            )}
            <button
              className="admin-login__secondary"
              disabled={submitting}
              onClick={() => navigate('/admin/articles')}
              type="button"
            >
              Batalkan
            </button>
            <button
              className="admin-login__secondary"
              disabled={submitting}
              type="submit"
            >
              {submitting ? 'Menyimpan…' : 'Simpan Draft'}
            </button>
            <button
              className="admin-login__submit"
              disabled={submitting}
              type="submit"
              value="publish"
            >
              {submitting ? 'Menyimpan…' : 'Terbitkan'}
            </button>
          </div>
        </aside>
      </form>
    </main>
  )
}

export default AdminArticleFormPage
