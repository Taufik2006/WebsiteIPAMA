import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'
import {
  cleanPageContent,
  getPagePath,
  normalizePageContent,
  STATIC_PAGE_LABELS,
  STATIC_PAGE_ROUTES,
} from '../../lib/sitePages.js'
import './AdminPages.css'

function createEmptyForm() {
  return {
    title: '',
    slug: '',
    description: '',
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

function AdminPageFormPage() {
  const { pageId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const isEditing = Boolean(pageId)
  const requestedSlug = new URLSearchParams(location.search).get('slug') ?? ''
  const requestedStaticSlug = Object.hasOwn(STATIC_PAGE_ROUTES, requestedSlug)
    ? requestedSlug
    : ''
  const [form, setForm] = useState(() => ({
    ...createEmptyForm(),
    title: STATIC_PAGE_LABELS[requestedStaticSlug] ?? '',
    slug: requestedStaticSlug,
  }))
  const [originalPage, setOriginalPage] = useState(null)
  const [staticTarget, setStaticTarget] = useState(requestedStaticSlug)
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    Boolean(requestedStaticSlug),
  )
  const [loading, setLoading] = useState(isEditing)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const slugIsFixed = Boolean(staticTarget)
  const publicPath = useMemo(() => getPagePath(form.slug), [form.slug])

  useEffect(() => {
    if (!pageId) return undefined

    let active = true

    async function loadPage() {
      try {
        const { data, error: queryError } = await supabase
          .from('pages')
          .select('id,title,slug,description,content,is_published,updated_at')
          .eq('id', pageId)
          .single()

        if (queryError) throw queryError
        const content = normalizePageContent(data.content)

        if (active) {
          setOriginalPage(data)
          setStaticTarget(
            Object.hasOwn(STATIC_PAGE_ROUTES, data.slug) ? data.slug : '',
          )
          setForm({
            title: data.title ?? '',
            slug: data.slug ?? '',
            description: data.description ?? '',
            content: content.length ? content : [{ type: 'paragraph', text: '' }],
          })
          setSlugManuallyEdited(true)
        }
      } catch (loadError) {
        if (active) setError(loadError.message || 'Halaman gagal dimuat.')
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadPage()

    return () => {
      active = false
    }
  }, [pageId])

  function addParagraph() {
    setForm((current) => ({
      ...current,
      content: [...current.content, { type: 'paragraph', text: '' }],
    }))
  }

  function removeParagraph(index) {
    setForm((current) => ({
      ...current,
      content: current.content.filter((_block, blockIndex) => blockIndex !== index),
    }))
  }

  async function handleSubmit(event, publish) {
    event.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const title = form.title.trim()
      const slug = form.slug.trim()
      const description = form.description.trim()
      const content = cleanPageContent(form.content)

      if (!title) throw new Error('Judul halaman wajib diisi.')
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        throw new Error('Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.')
      }
      if (!description) throw new Error('Deskripsi halaman wajib diisi.')
      if (content.length === 0) {
        throw new Error('Tambahkan minimal satu paragraf konten halaman.')
      }
      if (slugIsFixed && slug !== staticTarget) {
        throw new Error('Slug halaman navigasi utama tidak dapat diubah.')
      }

      let slugQuery = supabase.from('pages').select('id').eq('slug', slug)
      if (pageId) slugQuery = slugQuery.neq('id', pageId)

      const { data: existingPage, error: slugError } = await slugQuery
        .limit(1)
        .maybeSingle()

      if (slugError) throw slugError
      if (existingPage) throw new Error('Slug tersebut sudah digunakan halaman lain.')

      const payload = {
        title,
        slug,
        description,
        content,
        is_published: publish,
        updated_at: new Date().toISOString(),
      }
      const result = pageId
        ? await supabase
            .from('pages')
            .update(payload)
            .eq('id', pageId)
            .select('id')
            .single()
        : await supabase.from('pages').insert(payload).select('id').single()

      if (result.error) throw result.error

      navigate('/admin/pages', {
        replace: true,
        state: {
          notice: publish
            ? 'Halaman berhasil diterbitkan.'
            : 'Draft halaman berhasil disimpan.',
        },
      })
    } catch (saveError) {
      setError(saveError.message || 'Halaman gagal disimpan.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <main className="admin-page-form admin-dashboard__main" aria-live="polite">
        Memuat halaman…
      </main>
    )
  }

  if (isEditing && error && !originalPage) {
    return (
      <main className="admin-page-form admin-dashboard__main">
        <Link className="admin-articles__back" to="/admin/pages">
          ← Kembali ke halaman
        </Link>
        <p className="admin-articles__error" role="alert">{error}</p>
      </main>
    )
  }

  return (
    <main className="admin-page-form admin-dashboard__main">
      <div className="admin-pages__topline">
        <Link className="admin-articles__back" to="/admin/pages">
          ← Kembali ke halaman
        </Link>
      </div>

      <div className="admin-dashboard__heading">
        <div>
          <p className="admin-dashboard__eyebrow">IPAMA / Konten</p>
          <h1>{isEditing ? 'Edit halaman' : 'Tambah halaman'}</h1>
          {originalPage && (
            <span
              className={`admin-articles__status${originalPage.is_published ? ' is-published' : ' is-draft'}`}
            >
              {originalPage.is_published ? 'Published' : 'Draft'}
            </span>
          )}
        </div>
      </div>

      <form
        className="admin-page-form__form"
        onSubmit={(event) =>
          void handleSubmit(event, event.nativeEvent.submitter?.value === 'publish')
        }
      >
        <div className="admin-page-form__main">
          {!isEditing && (
            <label className="admin-page-form__field">
              Hubungkan ke halaman yang sudah ada
              <select
                onChange={(event) => {
                  const target = event.target.value
                  setStaticTarget(target)
                  setSlugManuallyEdited(true)
                  setForm((current) => ({
                    ...current,
                    slug: target || slugify(current.title),
                  }))
                }}
                value={staticTarget}
              >
                <option value="">Halaman baru (/halaman/…)</option>
                {Object.entries(STATIC_PAGE_LABELS).map(([slug, label]) => (
                  <option key={slug} value={slug}>
                    {label} — {STATIC_PAGE_ROUTES[slug]}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="admin-page-form__field">
            Judul halaman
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

          <label className="admin-page-form__field">
            Slug URL
            <span className="admin-page-form__slug">
              <span>{slugIsFixed ? 'Rute tetap' : '/halaman/'}</span>
              <input
                aria-describedby="admin-page-slug-help"
                disabled={slugIsFixed}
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
            <span className="admin-page-form__hint" id="admin-page-slug-help">
              {slugIsFixed
                ? 'Slug ini terhubung ke navigasi website dan dikunci untuk mencegah URL berubah.'
                : 'Slug baru menggunakan awalan /halaman/. Gunakan pilihan di atas untuk mengelola halaman statis yang sudah ada.'}
            </span>
          </label>

          <label className="admin-page-form__field">
            Deskripsi halaman
            <textarea
              maxLength={500}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
              required
              rows={3}
              value={form.description}
            />
          </label>

          <section className="admin-page-form__content" aria-labelledby="admin-page-content-title">
            <div className="admin-page-form__section-heading">
              <div>
                <h2 id="admin-page-content-title">Konten halaman</h2>
                <p>
                  Konten disimpan sebagai paragraf JSONB. Foto, susunan section,
                  dan navigasi halaman tetap mengikuti desain website.
                </p>
              </div>
            </div>

            <div className="admin-page-form__paragraphs">
              {form.content.map((block, index) => (
                <fieldset className="admin-page-form__paragraph" key={index}>
                  <legend>Paragraf {index + 1}</legend>
                  <label className="admin-page-form__field">
                    Teks
                    <textarea
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          content: current.content.map((currentBlock, blockIndex) =>
                            blockIndex === index
                              ? { ...currentBlock, text: event.target.value }
                              : currentBlock,
                          ),
                        }))
                      }
                      rows={4}
                      value={block.text}
                    />
                  </label>
                  <button
                    className="admin-page-form__remove"
                    disabled={form.content.length === 1}
                    onClick={() => removeParagraph(index)}
                    type="button"
                  >
                    Hapus paragraf
                  </button>
                </fieldset>
              ))}
            </div>
            <button
              className="admin-page-form__add"
              onClick={addParagraph}
              type="button"
            >
              + Tambah paragraf
            </button>
          </section>
        </div>

        <aside className="admin-page-form__sidebar">
          <section className="admin-page-form__preview">
            <h2>Alamat publik</h2>
            <p>{publicPath}</p>
            <p>
              {slugIsFixed
                ? 'Halaman ini akan mengisi teks yang sudah ditetapkan pada halaman tersebut.'
                : 'Halaman baru akan memakai template teks sederhana yang sudah tersedia.'}
            </p>
          </section>
          <div className="admin-page-form__actions">
            {error && (
              <p className="admin-articles__error" role="alert">{error}</p>
            )}
            <button
              className="admin-login__secondary"
              disabled={submitting}
              onClick={() => navigate('/admin/pages')}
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

export default AdminPageFormPage
