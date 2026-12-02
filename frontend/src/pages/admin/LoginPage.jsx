import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import useAuthStore from '../../store/useAuthStore'
import useSettingsStore from '../../store/useSettingsStore'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const { login, loading, error, token, clearError } = useAuthStore()
  const { settings, fetchSettings } = useSettingsStore()
  const navigate = useNavigate()

  useEffect(() => { if (token) navigate('/admin/dashboard', { replace: true }) }, [token])
  useEffect(() => clearError, [])
  useEffect(() => { fetchSettings() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await login(email, password)
      navigate('/admin/dashboard', { replace: true })
    } catch { /* error shown from store */ }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'linear-gradient(135deg,#1a1612,#2c2420)' }}>
      {/* Left decorative panel */}
      <div style={{ flex: 1, display: 'none', background: 'rgba(255,255,255,0.03)', alignItems: 'center', justifyContent: 'center', padding: 48 }} className="hidden lg:flex">
        <div style={{ textAlign: 'center' }}>
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: 48, color: '#fff', letterSpacing: 4 }}>
            {(() => {
              const name = (settings?.business_name || 'SHIVSHAKTI DISTRIBUTERS').toUpperCase()
              const words = name.split(' ')
              if (words.length === 1) return <span style={{ color: '#C9A84C' }}>{words[0]}</span>
              const abbrev = words.slice(1).map(w => w[0]).join('') + '.'
              return <>{words[0]}<span style={{ color: '#C9A84C' }}> {abbrev}</span></>
            })()}
          </span>
          <p style={{ color: '#888', marginTop: 16, fontSize: 15 }}>Premium Marble & Tiles — Admin Panel</p>
          <div style={{ display: 'flex', gap: 32, marginTop: 48, justifyContent: 'center' }}>
            {[['Products', 'Manage catalogue'], ['Inventory', 'Track stock'], ['Enquiries', 'Handle leads']].map(([t, d]) => (
              <div key={t} style={{ textAlign: 'center' }}>
                <p style={{ color: '#C9A84C', fontFamily: 'var(--font-heading)', fontSize: 20, margin: '0 0 4px' }}>{t}</p>
                <p style={{ color: '#666', fontSize: 12 }}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Login form */}
      <div style={{ width: '100%', maxWidth: 440, margin: 'auto', padding: 24 }}>
        <div style={{ background: '#fff', padding: 48 }}>
          <div style={{ marginBottom: 36, textAlign: 'center' }}>
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: 28, letterSpacing: 2 }}>
              {(() => {
                const name = (settings?.business_name || 'SHIVSHAKTI DISTRIBUTERS').toUpperCase()
                const words = name.split(' ')
                if (words.length === 1) return <span style={{ color: '#C9A84C' }}>{words[0]}</span>
                const abbrev = words.slice(1).map(w => w[0]).join('') + '.'
                return <>{words[0]}<span style={{ color: '#C9A84C' }}> {abbrev}</span></>
              })()}
            </span>
            <h2 style={{ fontSize: 20, fontWeight: 500, margin: '12px 0 4px', color: '#1C1C1C' }}>Admin Login</h2>
            <p style={{ fontSize: 13, color: '#888' }}>Sign in to your admin account</p>
          </div>

          {error && (
            <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', padding: 12, marginBottom: 20, fontSize: 13, color: '#991b1b', borderRadius: 2 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 6 }}>Email</label>
              <input
                className="input-base"
                type="email"
                required
                placeholder="admin@marblevista.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div>
              <label style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 6 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  className="input-base"
                  type={showPass ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  style={{ paddingRight: 44 }}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#888' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button className="btn-gold" type="submit" disabled={loading} style={{ marginTop: 8, justifyContent: 'center' }}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
            <div style={{ textAlign: 'center', marginTop: 14 }}>
              <Link to="/admin/forgot-password" style={{ fontSize: 12, color: '#C9A84C', textDecoration: 'none' }}>
                Forgot password?
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
