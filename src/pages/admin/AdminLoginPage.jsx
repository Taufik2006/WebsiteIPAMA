import { useEffect, useState } from 'react'
import { useContext } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'
import ipamaLogo from '../../assets/ipama-logo.png'
import AdminAuthContext from '../../contexts/AdminAuthContext.js'

function AdminLoginPage() {
  const { status, error: authError, refresh } = useContext(AdminAuthContext)
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [signOutError, setSignOutError] = useState('')

  useEffect(() => {
    if (status === 'authorized') {
      navigate('/admin', { replace: true })
    }
  }, [navigate, status])

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setFormError('')

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error) {
        setFormError(error.message)
      } else {
        setPassword('')
      }
    } catch (error) {
      setFormError(error.message || 'Login gagal karena terjadi kesalahan.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleSignOut() {
    setSignOutError('')

    try {
      const { error } = await supabase.auth.signOut()

      if (error) {
        setSignOutError(error.message)
      } else {
        navigate('/admin/login', { replace: true, state: null })
      }
    } catch (error) {
      setSignOutError(error.message || 'Logout gagal karena terjadi kesalahan.')
    }
  }

  const accessDenied =
    location.state?.accessDenied || status === 'unauthorized'

  return (
    <main className="admin-login">
      <div className="admin-login__panel">
        <aside className="admin-login__brand">
          <Link className="admin-login__brand-lockup" to="/" aria-label="Kembali ke website IPAMA">
            <img className="admin-login__logo" src={ipamaLogo} alt="" />
            <span>
              <span className="admin-login__brand-name">IPAMA</span>
              <span className="admin-login__brand-caption">Ikatan Pecinta Alam Gema</span>
            </span>
          </Link>

          <div className="admin-login__brand-copy">
            <p className="admin-login__eyebrow">Area administrator</p>
            <h1>Ruang pengelolaan IPAMA.</h1>
            <p>Masuk dengan akun yang telah diberi akses administrator.</p>
          </div>

          <p className="admin-login__brand-foot">Tangguh · Teguh · Tabah</p>
        </aside>

        <div className="admin-login__form-wrap">
          <form className="admin-login__form" onSubmit={handleSubmit}>
            <p className="admin-login__eyebrow">Admin dashboard</p>
            <h2>Selamat datang</h2>
            <p className="admin-login__intro">
              Gunakan email dan kata sandi akun admin IPAMA.
            </p>

            <label className="admin-login__field" htmlFor="admin-email">
              Email
              <input
                autoComplete="username"
                id="admin-email"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>

            <label className="admin-login__field" htmlFor="admin-password">
              Kata sandi
              <input
                autoComplete="current-password"
                id="admin-password"
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>

            {formError && (
              <p className="admin-login__message" role="alert">
                {formError}
              </p>
            )}
            {accessDenied && (
              <p className="admin-login__message" role="alert">
                Akun ini tidak terdaftar sebagai administrator dan tidak dapat
                membuka dashboard.
              </p>
            )}
            {authError && status === 'error' && (
              <p className="admin-login__message" role="alert">
                Verifikasi akses gagal: {authError.message}
              </p>
            )}
            {status === 'checking' && (
              <p className="admin-login__intro" aria-live="polite">
                Memverifikasi sesi administrator…
              </p>
            )}
            {signOutError && (
              <p className="admin-login__message" role="alert">
                Logout gagal: {signOutError}
              </p>
            )}

            {accessDenied ? (
              <button
                className="admin-login__submit"
                disabled={submitting}
                onClick={() => void handleSignOut()}
                type="button"
              >
                Keluar dari akun ini
              </button>
            ) : (
              <button
                className="admin-login__submit"
                disabled={submitting || status === 'checking'}
                type="submit"
              >
                {submitting ? 'Memproses…' : 'Masuk ke dashboard'}
              </button>
            )}

            {status === 'error' && (
              <button
                className="admin-login__secondary"
                onClick={() => void refresh()}
                type="button"
              >
                Coba verifikasi lagi
              </button>
            )}

            <p className="admin-login__fine-print">
              Akses dashboard hanya diberikan kepada admin yang terverifikasi.
            </p>
          </form>
        </div>
      </div>
    </main>
  )
}

export default AdminLoginPage
