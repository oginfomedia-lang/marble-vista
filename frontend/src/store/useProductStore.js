import { create } from 'zustand'
import { getProducts } from '../services/productService'

const useProductStore = create((set, get) => ({
  products: [],
  pagination: null,
  loading: false,
  error: null,
  filters: { search: '', category: '', minPrice: '', maxPrice: '', finish: '', sort: 'created_at', dir: 'desc' },

  setFilter: (key, value) =>
    set((s) => ({ filters: { ...s.filters, [key]: value } })),

  resetFilters: () =>
    set({ filters: { search: '', category: '', minPrice: '', maxPrice: '', finish: '', sort: 'created_at', dir: 'desc' } }),

  fetchProducts: async (page = 1, extraParams = {}) => {
    set({ loading: true, error: null })
    try {
      const { filters } = get()
      const params = { ...filters, page, limit: 12, ...extraParams }
      // Remove empty strings
      Object.keys(params).forEach((k) => { if (params[k] === '') delete params[k] })
      const data = await getProducts(params)
      set({ products: data.products, pagination: data.pagination, loading: false })
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to load products', loading: false })
    }
  },

  // Called by Socket.IO events to sync in real time
  syncProductCreated: (product) =>
    set((s) => ({ products: [product, ...s.products] })),

  syncProductUpdated: () => get().fetchProducts(),

  syncProductDeleted: (id) =>
    set((s) => ({ products: s.products.filter((p) => p.id !== id) })),
}))

export default useProductStore
