import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import useAuthStore from '../store/useAuthStore'

export default function ProtectedRoute({ children }) {
  const { user, token, loadUser } = useAuthStore()

  useEffect(() => {
    if (token && !user) loadUser()
  }, [token, user, loadUser])

  // No token → redirect to login immediately, never show admin content
  if (!token) return <Navigate to="/admin/login" replace />

  // Token present but user not yet validated → show spinner, never flash admin UI
  if (!user) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#1C1C1C' }}>
      <div style={{ width: 36, height: 36, border: '3px solid #333', borderTop: '3px solid #C9A84C', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )

  // User loaded but not an admin role → redirect (guards against future customer accounts)
  const role = user?.role || user?.Role?.name
  if (role !== 'admin' && role !== 'superadmin') return <Navigate to="/admin/login" replace />

  return children
}
