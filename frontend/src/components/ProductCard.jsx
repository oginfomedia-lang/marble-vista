import { Link } from 'react-router-dom'
import { Eye, Box, Upload } from 'lucide-react'

const BTN_BASE = {
  height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center',
  gap: 5, fontSize: 11, fontWeight: 600, letterSpacing: 0.3,
  textTransform: 'uppercase', borderRadius: 5, padding: '0 8px',
  whiteSpace: 'nowrap', textDecoration: 'none', transition: 'all 0.22s ease',
  flex: 1, minWidth: 0, cursor: 'pointer',
}
const BTN_GOLD    = { ...BTN_BASE, background: '#C5A347', color: '#fff', border: 'none' }
const BTN_OUTLINE = { ...BTN_BASE, background: '#fff', color: '#C5A347', border: '1px solid #C5A347' }

function StockBadge({ inv }) {
  if (!inv) return null
  const qty = parseFloat(inv.quantity)
  const threshold = parseFloat(inv.low_stock_threshold)
  if (qty === 0) return <span className="badge-out">Out of Stock</span>
  if (qty <= threshold) return <span className="badge-low">Low Stock</span>
  return <span className="badge-available">In Stock</span>
}

export default function ProductCard({ product }) {
  const primaryImg = product.ProductImages?.find((i) => i.is_primary) || product.ProductImages?.[0]

  return (
    <div className="product-card" style={{ background: '#fff', border: '1px solid #EDE7DA', display: 'flex', flexDirection: 'column' }}>
      {/* Image */}
      <div className="img-zoom" style={{ height: 220, overflow: 'hidden', background: '#F5F0E8', position: 'relative' }}>
        {primaryImg ? (
          <img src={primaryImg.image_url} alt={primaryImg.alt_text || product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#f5f0e8,#ede7da)' }}>
            <Box size={40} style={{ color: '#C9A84C', opacity: 0.4 }} />
          </div>
        )}
        {product.is_featured === 1 && (
          <span style={{ position: 'absolute', top: 12, left: 12, background: '#C9A84C', color: '#fff', fontSize: 10, letterSpacing: 1.5, padding: '3px 8px', textTransform: 'uppercase' }}>
            Featured
          </span>
        )}
        <div className="card-hover-overlay" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 36, background: 'linear-gradient(to top,rgba(201,168,76,0.18),transparent)', pointerEvents: 'none' }} />
      </div>

      {/* Info */}
      <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <p style={{ fontSize: 11, color: '#C9A84C', letterSpacing: 1.5, textTransform: 'uppercase', margin: '0 0 6px' }}>
          {product.Category?.name || product.material || '—'}
        </p>
        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 18, margin: '0 0 8px', color: '#1C1C1C', fontWeight: 400, lineHeight: 1.3 }}>
          {product.name}
        </h3>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          {parseFloat(product.price_per_sqft) > 0 ? (
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: 20, color: '#1C1C1C' }}>
              ₹{parseFloat(product.price_per_sqft).toLocaleString('en-IN')}
              <span style={{ fontSize: 12, color: '#888', fontFamily: 'var(--font-body)' }}>/sqft</span>
            </span>
          ) : (
            <span style={{ fontSize: 13, color: '#888', fontStyle: 'italic' }}>
              Price on Request
            </span>
          )}
          <StockBadge inv={product.Inventory} />
        </div>

        {/* Specs row */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
          {product.finish && <span style={{ fontSize: 11, color: '#888' }}>Finish: {product.finish}</span>}
          {product.length_cm && product.width_cm && (
            <span style={{ fontSize: 11, color: '#888' }}>{product.length_cm}×{product.width_cm} cm</span>
          )}
        </div>

        {/* Action buttons — always at card bottom */}
        <div style={{ display: 'flex', gap: 6, marginTop: 'auto' }}>
          <Link to={`/products/${product.id}`} style={BTN_GOLD}
            onMouseEnter={e => e.currentTarget.style.background = '#A8842E'}
            onMouseLeave={e => e.currentTarget.style.background = '#C5A347'}>
            <Eye size={11} /> Details
          </Link>
          <Link to={`/visualizer?product=${product.id}`} style={BTN_OUTLINE}
            onMouseEnter={e => { e.currentTarget.style.background = '#C5A347'; e.currentTarget.style.color = '#fff' }}
            onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#C5A347' }}>
            3D View
          </Link>
          <Link to={`/room-upload?product=${product.id}`} style={BTN_OUTLINE}
            onMouseEnter={e => { e.currentTarget.style.background = '#C5A347'; e.currentTarget.style.color = '#fff' }}
            onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#C5A347' }}>
            <Upload size={11} /> My Room
          </Link>
        </div>
      </div>
    </div>
  )
}
