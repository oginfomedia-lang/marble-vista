import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Pencil, Trash2, Search, ToggleLeft, ToggleRight, FileUp } from 'lucide-react'
import api from '../../services/api'

export default function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [deleting, setDeleting] = useState(null)
  const navigate = useNavigate()

  const fetchProducts = (p = 1, q = search) => {
    setLoading(true)
    const params = { page: p, limit: 15 }
    if (q) params.search = q
    api.get('/products', { params })
      .then((r) => { setProducts(r.data.data.products); setPagination(r.data.data.pagination) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchProducts(1, '') }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    fetchProducts(1, search)
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return
    setDeleting(id)
    try {
      await api.delete(`/products/${id}`)
      fetchProducts(page, search)
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed')
    } finally { setDeleting(null) }
  }

  const toggleActive = async (product) => {
    try {
      await api.patch(`/products/${product.id}/status`)
      fetchProducts(page, search)
    } catch { alert('Status update failed') }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>Products</h1>
          <p style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>{pagination?.total ?? '—'} total products</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/admin/products/import" className="btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <FileUp size={15} /> Import
          </Link>
          <Link to="/admin/products/add" className="btn-gold"><Plus size={15} /> Add Product</Link>
        </div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        <div style={{ position: 'relative', flex: '1 1 320px', maxWidth: 420 }}>
          <Search size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
          <input className="input-base" placeholder="Search by name or SKU…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 34 }} />
        </div>
        <button className="btn-gold" type="submit" style={{ padding: '10px 20px' }}>Search</button>
      </form>

      {/* Table */}
      <div style={{ background: '#fff', border: '1px solid #E5E7EB', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
              {['Name / SKU', 'Category', 'Price', 'Stock', 'Status', 'Actions'].map((h) => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#6B7280', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}><td colSpan={6} style={{ padding: '14px 16px', background: '#F9FAFB' }}>&nbsp;</td></tr>
              ))
            ) : products.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: '40px 16px', textAlign: 'center', color: '#9CA3AF' }}>No products found.</td></tr>
            ) : products.map((p) => {
              const qty = parseFloat(p.Inventory?.quantity ?? 0)
              const threshold = parseFloat(p.Inventory?.low_stock_threshold ?? 50)
              const stockColor = qty === 0 ? '#ef4444' : qty <= threshold ? '#f59e0b' : '#10b981'

              return (
                <tr key={p.id} style={{ borderBottom: '1px solid #F3F4F6' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#FAFAFA'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '14px 16px' }}>
                    <p style={{ margin: 0, fontWeight: 500, color: '#1C1C1C' }}>{p.name}</p>
                    <p style={{ margin: '2px 0 0', fontSize: 11, color: '#9CA3AF' }}>SKU: {p.sku}</p>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#374151' }}>{p.Category?.name || '—'}</td>
                  <td style={{ padding: '14px 16px', fontWeight: 500 }}>
                    {parseFloat(p.price_per_sqft) > 0
                      ? `₹${parseFloat(p.price_per_sqft).toLocaleString('en-IN')}`
                      : <span style={{ color: '#9CA3AF' }}>—</span>}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ color: stockColor, fontWeight: 500 }}>
                      {qty} {p.Inventory?.unit || ''}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <button onClick={() => toggleActive(p)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, color: p.is_active ? '#10b981' : '#9CA3AF' }}>
                      {p.is_active ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                      <span style={{ fontSize: 11 }}>{p.is_active ? 'Active' : 'Inactive'}</span>
                    </button>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => navigate(`/admin/products/edit/${p.id}`)}
                        style={{ background: '#EFF6FF', border: 'none', cursor: 'pointer', padding: '6px 10px', color: '#3b82f6', borderRadius: 4 }}>
                        <Pencil size={13} />
                      </button>
                      <button onClick={() => handleDelete(p.id, p.name)} disabled={deleting === p.id}
                        style={{ background: '#FEF2F2', border: 'none', cursor: 'pointer', padding: '6px 10px', color: '#ef4444', borderRadius: 4, opacity: deleting === p.id ? 0.5 : 1 }}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
          {Array.from({ length: pagination.pages }).map((_, i) => (
            <button key={i} onClick={() => { setPage(i + 1); fetchProducts(i + 1, search) }}
              style={{ padding: '7px 12px', border: '1px solid', cursor: 'pointer', fontSize: 13, borderRadius: 4, background: page === i + 1 ? '#C9A84C' : '#fff', color: page === i + 1 ? '#fff' : '#374151', borderColor: page === i + 1 ? '#C9A84C' : '#E5E7EB' }}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
