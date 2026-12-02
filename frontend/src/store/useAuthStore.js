import { create } from 'zustand'
import { login as apiLogin, logout as apiLogout, getProfile } from '../services/authService'

const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('mv_token') || null,
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const data = await apiLogin(email, password)
      localStorage.setItem('mv_token', data.token)
      localStorage.setItem('mv_user', JSON.stringify(data.user))
      set({ user: data.user, token: data.token, loading: false })
      return data
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed'
      set({ error: msg, loading: false })
      throw new Error(msg)
    }
  },

  logout: async () => {
    try { await apiLogout() } catch { /* ignore */ }
    localStorage.removeItem('mv_token')
    localStorage.removeItem('mv_user')
    set({ user: null, token: null })
  },

  loadUser: async () => {
    const token = localStorage.getItem('mv_token')
    if (!token) return
    try {
      const user = await getProfile()
      set({ user })
    } catch {
      localStorage.removeItem('mv_token')
      localStorage.removeItem('mv_user')
      set({ user: null, token: null })
    }
  },

  clearError: () => set({ error: null }),
}))

export default useAuthStore
