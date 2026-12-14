import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'
import './AdminArticles.css'

const ARTICLE_STATUS_FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'published', label: 'Published' },
  { id: 'draft', label: 'Draft' },
  { id: 'archived', label: 'Archived' },
]

async function fetchArticles() {
  const { data, error } = await supabase
    .from('articles')
    .select('id,title,slug,is_published,published_at,created_at,updated_at,archived_at,archived_was_published')
    .order('updated_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

function formatPublicationDate(value) {
  if (!value) return '—'

  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(date)
}

function AdminArticlesPage() {
  const location = useLocation()
  const [articles, setArticles] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [loadingId, setLoadingId] = useState('')
  const [error, setError] = useState(location.state?.error ?? '')
  const [notice, setNotice] = useState(location.state?.notice ?? '')

  useEffect(() => {
    let active = true

    fetchArticles()
      .then((data) => {
        if (active) {
          setArticles(data)
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message || 'Daftar artikel gagal dimuat.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const visibleArticles = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('id')

    return articles.filter((article) => {
      const status = article.archived_at
        ? 'archived'
        : article.is_published
          ? 'published'
          : 'draft'
      const matchesStatus = statusFilter === 'all' || status === statusFilter
      const matchesSearch =
        !normalizedSearch ||
        article.title.toLocaleLowerCase('id').includes(normalizedSearch)

      return matchesStatus && matchesSearch
    })
  }, [articles, search, statusFilter])

  const statusCounts = useMemo(
    () =>
      articles.reduce(
        (counts, article) => {
          if (article.archived_at) counts.archived += 1
          else if (article.is_published) counts.published += 1
          else counts.draft += 1
          counts.all += 1
          return counts
        },
        { all: 0, published: 0, draft: 0, archived: 0 },
      ),
    [articles],
  )

  async function loadArticles() {
    setLoading(true)
    setError('')

    try {
      setArticles(await fetchArticles())
    } catch (loadError) {
      setError(loadError.message || 'Daftar artikel gagal dimuat.')
    } finally {
      setLoading(false)
    }
  }

  async function handleArchiveToggle(article) {
    const isArchived = Boolean(article.archived_at)
    if (
      !window.confirm(
        isArchived
          ? `Pulihkan artikel “${article.title}” dari arsip?`
          : `Arsipkan artikel “${article.title}”? Artikel dapat dipulihkan nanti.`,
      )
    ) {
      return
    }

    setLoadingId(article.id)
    setError('')
    setNotice('')

    try {
      const now = new Date().toISOString()
      const wasPublished = article.archived_was_published
      const update = isArchived
        ? {
            archived_at: null,
            archived_was_published: null,
            is_published: Boolean(wasPublished),
            published_at: wasPublished ? article.published_at : null,
            updated_at: now,
          }
        : {
            archived_at: now,
            archived_was_published: article.is_published,
            is_published: false,
            updated_at: now,
          }
      const { data, error: archiveError } = await supabase
        .from('articles')
        .update(update)
        .eq('id', article.id)
        .select('id,title,slug,is_published,published_at,created_at,updated_at,archived_at,archived_was_published')
        .single()

      if (archiveError) throw archiveError

      setArticles((current) =>
        current.map((entry) => (entry.id === article.id ? data : entry)),
      )
      setNotice(isArchived ? 'Artikel berhasil dipulihkan.' : 'Artikel berhasil diarsipkan.')
    } catch (archiveError) {
      setError(archiveError.message || 'Status arsip artikel gagal diperbarui.')
    } finally {
      setLoadingId('')
    }
  }

  return (
    <main className="admin-articles admin-dashboard__main">
      <div className="admin-articles__topline">
        <Link className="admin-articles__back" to="/admin">
          ← Ringkasan
        </Link>
        <Link
          className="admin-login__submit admin-articles__add"
          to="/admin/articles/new"
        >
          <span aria-hidden="true">+</span> Tambah artikel
        </Link>
      </div>

      <div className="admin-dashboard__heading admin-articles__heading">
        <div>
          <p className="admin-dashboard__eyebrow">IPAMA / Konten</p>
          <h1>Artikel</h1>
          <p className="admin-articles__description">
            Artikel di database tampil di website setelah diterbitkan.
          </p>
        </div>
        <label className="admin-articles__search">
          <span className="visually-hidden">Cari berdasarkan judul</span>
          <input
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari judul artikel…"
            type="search"
            value={search}
          />
        </label>
      </div>

      {notice && (
        <p className="admin-articles__notice" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="admin-articles__error" role="alert">
          {error}
          <button
            onClick={() => {
              setLoading(true)
              void loadArticles()
            }}
            type="button"
          >
            Coba lagi
          </button>
        </p>
      )}

      <div
        aria-label="Filter artikel berdasarkan status"
        className="admin-articles__status-filters"
        role="group"
      >
        {ARTICLE_STATUS_FILTERS.map((filter) => (
          <button
            aria-pressed={statusFilter === filter.id}
            className={`admin-articles__status-filter${statusFilter === filter.id ? ' is-active' : ''}`}
            key={filter.id}
            onClick={() => setStatusFilter(filter.id)}
            type="button"
          >
            {filter.label}
            <span>{statusCounts[filter.id]}</span>
          </button>
        ))}
      </div>

      <section
        aria-label="Daftar artikel"
        aria-busy={loading}
        className="admin-articles__panel"
      >
        {loading ? (
          <p className="admin-articles__empty" aria-live="polite">
            Memuat artikel…
          </p>
        ) : visibleArticles.length === 0 ? (
          <div className="admin-articles__empty">
            <h2>
              {articles.length === 0
                ? 'Belum ada artikel CMS'
                : search
                  ? 'Artikel tidak ditemukan'
                  : `Tidak ada artikel ${ARTICLE_STATUS_FILTERS.find((filter) => filter.id === statusFilter)?.label.toLowerCase()}`}
            </h2>
            <p>
              {articles.length === 0
                ? 'Artikel statis website tetap tersedia. Tambahkan artikel CMS untuk mulai mengelola konten dari dashboard.'
                : search
                ? 'Coba kata kunci judul yang lain.'
                : 'Pilih filter status lain untuk melihat artikel yang tersedia.'}
            </p>
          </div>
        ) : (
          <div className="admin-articles__table-wrap">
            <table className="admin-articles__table">
              <thead>
                <tr>
                  <th scope="col">Artikel</th>
                  <th scope="col">Status</th>
                  <th scope="col">Tanggal publikasi</th>
                  <th scope="col"><span className="visually-hidden">Aksi</span></th>
                </tr>
              </thead>
              <tbody>
                {visibleArticles.map((article) => (
                  <tr key={article.id}>
                    <td data-label="Artikel">
                      <span className="admin-articles__title">
                        {article.title}
                      </span>
                      <span className="admin-articles__slug">
                        /artikel/{article.slug}
                      </span>
                    </td>
                    <td data-label="Status">
                      <span
                        className={`admin-articles__status${article.archived_at ? ' is-draft' : article.is_published ? ' is-published' : ' is-draft'}`}
                      >
                        {article.archived_at
                          ? 'Archived'
                          : article.is_published
                            ? 'Published'
                            : 'Draft'}
                      </span>
                    </td>
                    <td data-label="Tanggal publikasi">
                      {article.is_published || article.archived_at
                        ? formatPublicationDate(article.published_at)
                        : '—'}
                    </td>
                    <td data-label="Aksi" className="admin-articles__actions">
                      <Link
                        className="admin-articles__action"
                        to={`/admin/articles/${article.id}/edit`}
                      >
                        Edit
                      </Link>
                      <button
                        className="admin-articles__action"
                        disabled={loadingId === article.id}
                        onClick={() => void handleArchiveToggle(article)}
                        type="button"
                      >
                        {loadingId === article.id
                          ? 'Menyimpan…'
                          : article.archived_at
                            ? 'Pulihkan'
                            : 'Arsipkan'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default AdminArticlesPage
