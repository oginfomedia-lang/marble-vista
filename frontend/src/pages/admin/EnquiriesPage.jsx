import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Eye, Trash2 } from 'lucide-react'
import api from '../../services/api'

const STATUS_OPTIONS = ['all', 'new', 'in_progress', 'resolved', 'closed']

const STATUS_COLORS = {
  new:         { color: '#C9A84C', bg: '#fef9ec' },
  in_progress: { color: '#3b82f6', bg: '#eff6ff' },
  resolved:    { color: '#10b981', bg: '#d1fae5' },
  closed:      { color: '#6b7280', bg: '#f3f4f6' },
}

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const navigate = useNavigate()

  const load = (p = page, st = status, q = search) => {
    setLoading(true)
    const params = { page: p, limit: 20 }
    if (st !== 'all') params.status = st
    if (q) params.search = q
    api.get('/enquiries', { params })
      .then((r) => { setEnquiries(r.data.data.enquiries); setPagination(r.data.data.pagination) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }
  useEffect(() => load(1, status, search), [status])

  const handleSearch = (e) => {
    e.preventDefault()
    setPage(1)
    load(1, status, search)
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete enquiry from "${name}"?`)) return
    try {
      await api.delete(`/enquiries/${id}`)
      load(page, status, search)
    } catch { alert('Delete failed') }
  }

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>Enquiries</h1>
        <p style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>{pagination?.total ?? '—'} total enquiries</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        {/* Status tabs */}
        <div style={{ display: 'flex', gap: 4, background: '#F3F4F6', padding: 4, borderRadius: 6 }}>
          {STATUS_OPTIONS.map((s) => (
            <button key={s} onClick={() => { setStatus(s); setPage(1) }}
              style={{ padding: '6px 14px', fontSize: 12, border: 'none', cursor: 'pointer', borderRadius: 4, textTransform: 'capitalize', background: status === s ? '#fff' : 'transparent', color: status === s ? '#1C1C1C' : '#6B7280', fontWeight: status === s ? 600 : 400, boxShadow: status === s ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: 'all 0.15s' }}>
              {s === 'all' ? 'All' : s.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, marginLeft: 'auto' }}>
          <div style={{ position: 'relative' }}>
            <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
            <input className="input-base" placeholder="Search name, phone…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: 30, width: 220 }} />
          </div>
          <button className="btn-gold" type="submit" style={{ padding: '9px 18px' }}>Search</button>
        </form>
      </div>

      <div style={{ background: '#fff', border: '1px solid #E5E7EB', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
              {['Customer', 'Contact', 'Product', 'Status', 'Date', 'Actions'].map((h) => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#6B7280', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={6} style={{ padding: 20, background: '#F9FAFB' }}>&nbsp;</td></tr>)
            ) : enquiries.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: '40px 16px', textAlign: 'center', color: '#9CA3AF' }}>No enquiries found.</td></tr>
            ) : enquiries.map((e) => {
              const sc = STATUS_COLORS[e.status] || STATUS_COLORS.new
              return (
                <tr key={e.id} style={{ borderBottom: '1px solid #F3F4F6' }}
                  onMouseEnter={(el) => el.currentTarget.style.background = '#FAFAFA'}
                  onMouseLeave={(el) => el.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '14px 16px' }}>
                    <p style={{ margin: 0, fontWeight: 500, color: '#1C1C1C' }}>{e.name}</p>
                    {e.email && <p style={{ margin: '2px 0 0', fontSize: 11, color: '#9CA3AF' }}>{e.email}</p>}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#374151' }}>{e.phone}</td>
                  <td style={{ padding: '14px 16px', color: '#6B7280' }}>{e.Product?.name || <span style={{ color: '#D1D5DB' }}>—</span>}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: sc.bg, color: sc.color, fontWeight: 500, textTransform: 'capitalize' }}>
                      {e.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#6B7280', fontSize: 12 }}>{formatDate(e.created_at)}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => navigate(`/admin/enquiries/${e.id}`)}
                        style={{ background: '#EFF6FF', border: 'none', cursor: 'pointer', padding: '6px 10px', color: '#3b82f6', borderRadius: 4 }}><Eye size={13} /></button>
                      <button onClick={() => handleDelete(e.id, e.name)}
                        style={{ background: '#FEF2F2', border: 'none', cursor: 'pointer', padding: '6px 10px', color: '#ef4444', borderRadius: 4 }}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {pagination && pagination.pages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
          {Array.from({ length: pagination.pages }).map((_, i) => (
            <button key={i} onClick={() => { setPage(i + 1); load(i + 1, status, search) }}
              style={{ padding: '7px 12px', border: '1px solid', cursor: 'pointer', fontSize: 13, borderRadius: 4, background: page === i + 1 ? '#C9A84C' : '#fff', color: page === i + 1 ? '#fff' : '#374151', borderColor: page === i + 1 ? '#C9A84C' : '#E5E7EB' }}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
