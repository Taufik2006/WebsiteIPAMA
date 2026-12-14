import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'
import {
  getPagePath,
  STATIC_PAGE_LABELS,
  STATIC_PAGE_ROUTES,
} from '../../lib/sitePages.js'
import './AdminPages.css'

async function fetchPages() {
  const { data, error } = await supabase
    .from('pages')
    .select('id,title,slug,description,content,is_published,updated_at')
    .order('updated_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

function formatUpdatedAt(value) {
  if (!value) return '—'

  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(date)
}

function AdminPagesPage() {
  const location = useLocation()
  const [pages, setPages] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const notice = location.state?.notice ?? ''

  useEffect(() => {
    let active = true

    fetchPages()
      .then((data) => {
        if (active) {
          setPages(data)
          setError('')
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Daftar halaman gagal dimuat.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const listedPages = useMemo(() => {
    const storedPages = new Map(pages.map((page) => [page.slug, page]))
    const staticPages = Object.entries(STATIC_PAGE_LABELS).map(
      ([slug, title]) => {
        const page = storedPages.get(slug)
        return page
          ? { ...page, isStaticRoute: true }
          : {
              id: `static-${slug}`,
              title,
              slug,
              is_published: null,
              updated_at: null,
              isStaticRoute: true,
              isUnmanaged: true,
            }
      },
    )
    const customPages = pages.filter(
      (page) => !Object.hasOwn(STATIC_PAGE_ROUTES, page.slug),
    )

    return [...staticPages, ...customPages]
  }, [pages])

  const visiblePages = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id')
    if (!query) return listedPages

    return listedPages.filter((page) =>
      `${page.title} ${page.slug}`.toLocaleLowerCase('id').includes(query),
    )
  }, [listedPages, search])

  async function reloadPages() {
    setLoading(true)
    setError('')

    try {
      setPages(await fetchPages())
    } catch (loadError) {
      setError(loadError.message || 'Daftar halaman gagal dimuat.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="admin-pages admin-dashboard__main">
      <div className="admin-pages__topline">
        <Link className="admin-articles__back" to="/admin">
          ← Ringkasan
        </Link>
        <Link
          className="admin-login__submit admin-articles__add"
          to="/admin/pages/new"
        >
          <span aria-hidden="true">+</span> Tambah halaman
        </Link>
      </div>

      <div className="admin-dashboard__heading admin-pages__heading">
        <div>
          <p className="admin-dashboard__eyebrow">IPAMA / Konten</p>
          <h1>Halaman website</h1>
          <p className="admin-articles__description">
            Halaman terbit tampil di URL tetap atau di /halaman/{'{slug}'}.
          </p>
        </div>
        <label className="admin-articles__search">
          <span className="visually-hidden">Cari berdasarkan judul atau slug</span>
          <input
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari halaman…"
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
              void reloadPages()
            }}
            type="button"
          >
            Coba lagi
          </button>
        </p>
      )}

      <section
        aria-label="Daftar halaman website"
        aria-busy={loading}
        className="admin-articles__panel"
      >
        {loading ? (
          <p className="admin-articles__empty" aria-live="polite">
            Memuat halaman…
          </p>
        ) : visiblePages.length === 0 ? (
          <div className="admin-articles__empty">
            <h2>Halaman tidak ditemukan</h2>
            <p>
              Coba kata kunci judul atau slug lain.
            </p>
          </div>
        ) : (
          <div className="admin-articles__table-wrap">
            <table className="admin-articles__table">
              <thead>
                <tr>
                  <th scope="col">Halaman</th>
                  <th scope="col">Status</th>
                  <th scope="col">Terakhir diperbarui</th>
                  <th scope="col"><span className="visually-hidden">Aksi</span></th>
                </tr>
              </thead>
              <tbody>
                {visiblePages.map((page) => (
                  <tr key={page.id}>
                    <td data-label="Halaman">
                      <span className="admin-articles__title">{page.title}</span>
                      <span className="admin-articles__slug">
                        {getPagePath(page.slug)}
                      </span>
                    </td>
                    <td data-label="Status">
                      {page.isUnmanaged ? (
                        <span className="admin-pages__status-static">
                          Statis
                        </span>
                      ) : (
                        <span
                          className={`admin-articles__status${page.is_published ? ' is-published' : ' is-draft'}`}
                        >
                          {page.is_published ? 'Published' : 'Draft'}
                        </span>
                      )}
                    </td>
                    <td data-label="Terakhir diperbarui">
                      {formatUpdatedAt(page.updated_at)}
                    </td>
                    <td className="admin-articles__actions" data-label="Aksi">
                      {(page.isUnmanaged || page.is_published) && (
                        <Link
                          className="admin-articles__action"
                          to={getPagePath(page.slug)}
                        >
                          Lihat
                        </Link>
                      )}
                      <Link
                        className="admin-articles__action"
                        to={
                          page.isUnmanaged
                            ? `/admin/pages/new?slug=${page.slug}`
                            : `/admin/pages/${page.id}/edit`
                        }
                      >
                        {page.isUnmanaged ? 'Kelola' : 'Edit'}
                      </Link>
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

export default AdminPagesPage
