import { Navigate, useLocation } from 'react-router-dom'
import { useContext } from 'react'
import AdminAuthContext from '../../contexts/AdminAuthContext.js'

function RequireAdmin({ children }) {
  const { status, error, refresh } = useContext(AdminAuthContext)
  const location = useLocation()

  if (status === 'checking') {
    return (
      <main className="admin-gate" aria-live="polite">
        <div className="admin-gate__card">
          <p>Memverifikasi sesi dan akses administrator…</p>
        </div>
      </main>
    )
  }

  if (status === 'unauthenticated' || status === 'unauthorized') {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{
          from: location.pathname,
          accessDenied: status === 'unauthorized',
        }}
      />
    )
  }

  if (status === 'error') {
    return (
      <main className="admin-gate">
        <div className="admin-gate__card" role="alert">
          <h1>Akses admin belum dapat diverifikasi</h1>
          <p>{error?.message || 'Terjadi kesalahan saat memverifikasi akses.'}</p>
          <button
            className="admin-login__submit"
            onClick={() => void refresh()}
            type="button"
          >
            Coba lagi
          </button>
        </div>
      </main>
    )
  }

  return children
}

export default RequireAdmin
