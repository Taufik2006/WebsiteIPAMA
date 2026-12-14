import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'
import ipamaLogo from '../../assets/ipama-logo.png'
import AdminAuthContext from '../../contexts/AdminAuthContext.js'

function AdminDashboardPage() {
  const { user } = useContext(AdminAuthContext)
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  async function handleLogout() {
    setLoggingOut(true)
    setLogoutError('')

    try {
      const { error } = await supabase.auth.signOut()

      if (error) {
        setLogoutError(error.message)
      }
    } catch (error) {
      setLogoutError(error.message || 'Logout gagal karena terjadi kesalahan.')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-topbar">
        <Link className="admin-topbar__brand" to="/admin" aria-label="IPAMA Admin">
          <img className="admin-topbar__logo" src={ipamaLogo} alt="" />
          <span>
            <span className="admin-topbar__brand-name">IPAMA</span>
            <span className="admin-topbar__brand-caption">Admin dashboard</span>
          </span>
        </Link>

        <div className="admin-topbar__actions">
          <span className="admin-topbar__user">{user?.email}</span>
          <button
            className="admin-topbar__logout"
            disabled={loggingOut}
            onClick={() => void handleLogout()}
            type="button"
          >
            {loggingOut ? 'Keluar…' : 'Keluar'}
          </button>
        </div>
      </header>

      <main className="admin-dashboard__main">
        <div className="admin-dashboard__heading">
          <div>
            <p className="admin-dashboard__eyebrow">IPAMA / Administrator</p>
            <h1>Ringkasan</h1>
          </div>
          <a className="admin-dashboard__site-link" href="/">
            Lihat website <span aria-hidden="true">↗</span>
          </a>
        </div>

        <section className="admin-dashboard__welcome" aria-labelledby="admin-welcome-title">
          <p className="admin-dashboard__welcome-label">
            <span className="admin-dashboard__status-dot" aria-hidden="true" />
            Akses administrator terverifikasi
          </p>
          <h2 id="admin-welcome-title">Dashboard admin IPAMA siap.</h2>
          <p>
            Autentikasi dan pembatasan akses aktif. Pilih modul yang ingin
            dikelola.
          </p>
          <nav
            aria-label="Modul pengelolaan website"
            className="admin-dashboard__module-links"
          >
            <Link
              className="admin-dashboard__site-link admin-dashboard__articles-link"
              to="/admin/articles"
            >
              Kelola artikel <span aria-hidden="true">→</span>
            </Link>
            <Link
              className="admin-dashboard__site-link admin-dashboard__articles-link"
              to="/admin/pages"
            >
              Kelola halaman <span aria-hidden="true">→</span>
            </Link>
            <Link
              className="admin-dashboard__site-link admin-dashboard__articles-link"
              to="/admin/organization"
            >
              Kelola struktur organisasi <span aria-hidden="true">→</span>
            </Link>
          </nav>
          {logoutError && (
            <p className="admin-dashboard__signout-error" role="alert">
              Logout gagal: {logoutError}
            </p>
          )}
        </section>
      </main>
    </div>
  )
}

export default AdminDashboardPage
