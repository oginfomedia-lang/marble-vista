import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowLeft } from 'lucide-react'
import api from '../../services/api'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      await api.post('/auth/forgot-password', { email: email.trim() })
      setSent(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'linear-gradient(135deg,#1a1612,#2c2420)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ background: '#fff', padding: 48 }}>

          {sent ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 64, height: 64, background: '#d1fae5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <Mail size={28} style={{ color: '#065f46' }} />
              </div>
              <h2 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 12px', color: '#1C1C1C' }}>Check Your Email</h2>
              <p style={{ fontSize: 14, color: '#6B7280', lineHeight: 1.7, margin: '0 0 28px' }}>
                If <strong>{email}</strong> is registered, you'll receive a password reset link shortly. The link expires in 15 minutes.
              </p>
              <p style={{ fontSize: 12, color: '#9CA3AF', margin: '0 0 20px' }}>
                Didn't receive it? Check your spam folder or{' '}
                <button onClick={() => setSent(false)} style={{ background: 'none', border: 'none', color: '#C9A84C', cursor: 'pointer', fontSize: 12, padding: 0 }}>
                  try again
                </button>.
              </p>
              <Link to="/admin/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#C9A84C', textDecoration: 'none' }}>
                <ArrowLeft size={14} /> Back to Login
              </Link>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 28 }}>
                <h2 style={{ fontSize: 22, fontWeight: 600, margin: '0 0 8px', color: '#1C1C1C' }}>Forgot Password?</h2>
                <p style={{ fontSize: 13, color: '#6B7280', margin: 0, lineHeight: 1.6 }}>
                  Enter your admin email and we'll send you a link to reset your password.
                </p>
              </div>

              {error && (
                <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', padding: 12, marginBottom: 20, fontSize: 13, color: '#991b1b', borderRadius: 2 }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 6 }}>Email Address</label>
                  <input
                    className="input-base"
                    type="email"
                    required
                    placeholder="admin@yourbusiness.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
                <button className="btn-gold" type="submit" disabled={loading} style={{ marginTop: 4, justifyContent: 'center' }}>
                  {loading ? 'Sending…' : 'Send Reset Link'}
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
