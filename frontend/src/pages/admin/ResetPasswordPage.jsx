import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, ArrowLeft } from 'lucide-react'
import api from '../../services/api'

export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const token = params.get('token')

  const [form, setForm] = useState({ newPw: '', confirm: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (success) {
      const id = setTimeout(() => navigate('/admin/login', { replace: true }), 2500)
      return () => clearTimeout(id)
    }
  }, [success, navigate])

  if (!token) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', background: 'linear-gradient(135deg,#1a1612,#2c2420)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ background: '#fff', padding: 48, maxWidth: 420, width: '100%', textAlign: 'center' }}>
          <p style={{ color: '#991b1b', fontSize: 14, marginBottom: 20 }}>Invalid reset link. Please request a new one.</p>
          <Link to="/admin/forgot-password" className="btn-gold" style={{ justifyContent: 'center' }}>Request New Link</Link>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.newPw !== form.confirm) { setError('Passwords do not match.'); return }
    if (form.newPw.length < 8) { setError('Password must be at least 8 characters.'); return }
    setLoading(true); setError('')
    try {
      await api.post('/auth/reset-password', { token, new_password: form.newPw })
      setSuccess(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Reset link is invalid or has expired. Please request a new one.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'linear-gradient(135deg,#1a1612,#2c2420)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ background: '#fff', padding: 48 }}>

          {success ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 64, height: 64, background: '#d1fae5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <span style={{ fontSize: 28, color: '#065f46' }}>✓</span>
              </div>
              <h2 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 12px', color: '#1C1C1C' }}>Password Changed!</h2>
              <p style={{ fontSize: 14, color: '#6B7280', lineHeight: 1.7 }}>
                Your password has been updated successfully.<br />Redirecting to login…
              </p>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 8px', color: '#1C1C1C' }}>Set New Password</h2>
                <p style={{ fontSize: 13, color: '#6B7280', margin: 0 }}>Enter and confirm your new password below.</p>
              </div>

              {error && (
                <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', padding: 12, marginBottom: 20, fontSize: 13, color: '#991b1b', borderRadius: 2 }}>
                  {error}{' '}
                  {error.includes('expired') && (
                    <Link to="/admin/forgot-password" style={{ color: '#991b1b', fontWeight: 600 }}>Request a new link →</Link>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 6 }}>New Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      className="input-base"
                      type={showPw ? 'text' : 'password'}
                      required
                      placeholder="Min. 8 characters"
                      value={form.newPw}
                      onChange={(e) => setForm((f) => ({ ...f, newPw: e.target.value }))}
                      style={{ paddingRight: 44 }}
                    />
                    <button type="button" onClick={() => setShowPw(!showPw)}
                      style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#888' }}>
                      {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 6 }}>Confirm Password</label>
                  <input
                    className="input-base"
                    type={showPw ? 'text' : 'password'}
                    required
                    placeholder="Repeat new password"
                    value={form.confirm}
                    onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))}
                  />
                </div>
                <button className="btn-gold" type="submit" disabled={loading} style={{ marginTop: 4, justifyContent: 'center' }}>
                  {loading ? 'Saving…' : 'Set New Password'}
                </button>
              </form>

              <div style={{ textAlign: 'center', marginTop: 20 }}>
                <Link to="/admin/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#6B7280', textDecoration: 'none' }}>
                  <ArrowLeft size={14} /> Back to Login
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
