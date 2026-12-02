import { Link } from 'react-router-dom'
import { Eye, Box, Upload } from 'lucide-react'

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
  const waUrl = `https://wa.me/?text=${encodeURIComponent(`Hi, I'm interested in ${product.name} – ${window.location.origin}/products/${product.id}`)}`

  return (
    <div className="product-card" style={{ background: '#fff', border: '1px solid #EDE7DA' }}>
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
      <div style={{ padding: '16px 20px' }}>
        <p style={{ fontSize: 11, color: '#C9A84C', letterSpacing: 1.5, textTransform: 'uppercase', margin: '0 0 6px' }}>
          {product.Category?.name || product.material || '—'}
        </p>
        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 18, margin: '0 0 8px', color: '#1C1C1C', fontWeight: 400, lineHeight: 1.3 }}>
          {product.name}
        </h3>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: 20, color: '#1C1C1C' }}>
            ₹{parseFloat(product.price_per_sqft).toLocaleString('en-IN')}
            <span style={{ fontSize: 12, color: '#888', fontFamily: 'var(--font-body)' }}>/sqft</span>
          </span>
          <StockBadge inv={product.Inventory} />
        </div>

        {/* Specs row */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
          {product.finish && <span style={{ fontSize: 11, color: '#888' }}>Finish: {product.finish}</span>}
          {product.length_cm && product.width_cm && (
            <span style={{ fontSize: 11, color: '#888' }}>{product.length_cm}×{product.width_cm} cm</span>
          )}
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <Link to={`/products/${product.id}`} className="btn-gold" style={{ flex: 1, justifyContent: 'center', fontSize: 11, padding: '9px 0', minWidth: 90 }}>
            <Eye size={12} /> Details
          </Link>
          <Link to={`/visualizer?product=${product.id}`} className="btn-outline" style={{ flex: 1, justifyContent: 'center', fontSize: 11, padding: '9px 0', minWidth: 60 }}>
            3D View
          </Link>
          <Link to={`/room-upload?product=${product.id}`} className="btn-outline" style={{ flex: 1, justifyContent: 'center', fontSize: 11, padding: '9px 0', minWidth: 80 }}>
            <Upload size={11} /> My Room
          </Link>
          <a href={waUrl} target="_blank" rel="noopener noreferrer" title="Share on WhatsApp"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, background: '#25D366', color: '#fff', flexShrink: 0, textDecoration: 'none', transition: 'background 0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#1da851'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#25D366'}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
              <path d="M11.976 2C6.456 2 2 6.455 2 11.976c0 1.896.52 3.666 1.426 5.189L2 22l4.969-1.398A9.934 9.934 0 0011.976 22C17.496 22 22 17.545 22 12.024 22 6.502 17.496 2 11.976 2zm0 18.153a8.14 8.14 0 01-4.396-1.283l-.315-.187-3.258.917.927-3.167-.206-.326a8.14 8.14 0 01-1.251-4.11c0-4.502 3.65-8.153 8.153-8.153 4.503 0 8.154 3.651 8.154 8.153 0 4.501-3.651 8.156-8.154 8.156z"/>
            </svg>
          </a>
        </div>
      </div>
    </div>
  )
}
