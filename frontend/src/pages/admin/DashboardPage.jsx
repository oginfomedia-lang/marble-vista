import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, Tags, Warehouse, MessageSquare, AlertTriangle, XCircle, TrendingUp, ArrowRight } from 'lucide-react'
import api from '../../services/api'

function StatCard({ icon: Icon, label, value, color, to }) {
  return (
    <Link to={to || '#'} style={{ textDecoration: 'none' }}>
      <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 24, display: 'flex', alignItems: 'center', gap: 20, transition: 'box-shadow 0.2s' }}
        onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)'}
        onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'none'}
      >
        <div style={{ width: 52, height: 52, background: color + '15', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={22} style={{ color }} />
        </div>
        <div>
          <p style={{ fontSize: 28, fontWeight: 600, color: '#1C1C1C', margin: 0, lineHeight: 1 }}>{value}</p>
          <p style={{ fontSize: 12, color: '#6B7280', margin: '4px 0 0' }}>{label}</p>
        </div>
      </div>
    </Link>
  )
}

function StatusDot({ status }) {
  const colors = { new: '#C9A84C', in_progress: '#3b82f6', resolved: '#10b981', closed: '#6b7280' }
  return <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: colors[status] || '#888', marginRight: 6 }} />
}

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/admin/stats').then((r) => setData(r.data.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 16 }}>
      {Array.from({ length: 6 }).map((_, i) => <div key={i} style={{ background: '#fff', height: 100, border: '1px solid #E5E7EB' }} />)}
    </div>
  )

  const { stats, recentProducts, recentEnquiries } = data || {}

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0, color: '#1C1C1C' }}>Dashboard</h1>
        <p style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>Welcome back — here's your showroom overview.</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 16, marginBottom: 32 }}>
        <StatCard icon={Package}       label="Active Products"  value={stats?.totalProducts  ?? '—'} color="#C9A84C" to="/admin/products"   />
        <StatCard icon={Tags}          label="Categories"       value={stats?.totalCategories ?? '—'} color="#6366f1" to="/admin/categories" />
        <StatCard icon={MessageSquare} label="Total Enquiries"  value={stats?.totalEnquiries  ?? '—'} color="#10b981" to="/admin/enquiries"  />
        <StatCard icon={TrendingUp}    label="New Enquiries"    value={stats?.newEnquiries    ?? '—'} color="#3b82f6" to="/admin/enquiries"  />
        <StatCard icon={AlertTriangle} label="Low Stock Items"  value={stats?.lowStockItems   ?? '—'} color="#f59e0b" to="/admin/inventory"  />
        <StatCard icon={XCircle}       label="Out of Stock"     value={stats?.outOfStockItems ?? '—'} color="#ef4444" to="/admin/inventory"  />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Recent products */}
        <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>Recently Added Products</h3>
            <Link to="/admin/products" style={{ fontSize: 12, color: '#C9A84C', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              View All <ArrowRight size={12} />
            </Link>
          </div>
          {(!recentProducts || recentProducts.length === 0) ? (
            <p style={{ color: '#888', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>No products yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {recentProducts.map((p) => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #F3F4F6' }}>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 500, margin: 0, color: '#1C1C1C' }}>{p.name}</p>
                    <p style={{ fontSize: 11, color: '#9CA3AF', margin: '2px 0 0' }}>{p.sku} · {p.Category?.name}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: 13, fontWeight: 500, margin: 0 }}>
                      {parseFloat(p.price_per_sqft) > 0
                        ? `₹${parseFloat(p.price_per_sqft).toLocaleString('en-IN')}`
                        : <span style={{ color: '#9CA3AF' }}>—</span>}
                    </p>
                    <span style={{ fontSize: 10, padding: '2px 6px', background: p.is_active ? '#d1fae5' : '#fee2e2', color: p.is_active ? '#065f46' : '#991b1b', borderRadius: 2 }}>
                      {p.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Link to="/admin/products/add" className="btn-gold" style={{ display: 'block', textAlign: 'center', marginTop: 20 }}>
            + Add New Product
          </Link>
        </div>

        {/* Recent enquiries */}
        <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>Recent Enquiries</h3>
            <Link to="/admin/enquiries" style={{ fontSize: 12, color: '#C9A84C', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
              View All <ArrowRight size={12} />
            </Link>
          </div>
          {(!recentEnquiries || recentEnquiries.length === 0) ? (
            <p style={{ color: '#888', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>No enquiries yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {recentEnquiries.map((e) => (
                <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #F3F4F6' }}>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 500, margin: 0, color: '#1C1C1C' }}>{e.name}</p>
                    <p style={{ fontSize: 11, color: '#9CA3AF', margin: '2px 0 0' }}>{e.phone} {e.Product ? `· ${e.Product.name}` : ''}</p>
                  </div>
                  <span style={{ fontSize: 11, textTransform: 'capitalize' }}>
                    <StatusDot status={e.status} />{e.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
