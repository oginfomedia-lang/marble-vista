import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Box, ChevronLeft, ChevronRight, Phone, MessageSquare, Eye, Upload, Calculator } from 'lucide-react'
import { getProduct, getProducts } from '../../services/productService'
import { submitEnquiry } from '../../services/enquiryService'
import ProductCard from '../../components/ProductCard'
import TopDownPreview from '../../components/TopDownPreview'
import useSettingsStore from '../../store/useSettingsStore'

function StockBadge({ inv }) {
  if (!inv) return null
  const qty = parseFloat(inv.quantity)
  const threshold = parseFloat(inv.low_stock_threshold)
  if (qty === 0) return <span className="badge-out">Out of Stock</span>
  if (qty <= threshold) return <span className="badge-low">Low Stock — {qty} {inv.unit} left</span>
  return <span className="badge-available">In Stock — {qty} {inv.unit} available</span>
}

export default function ProductDetailPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const { settings, fetchSettings } = useSettingsStore()
  useEffect(() => { fetchSettings() }, [])
  const [activeImg, setActiveImg] = useState(0)
  const [viewMode, setViewMode] = useState('gallery')
  const [calcSize, setCalcSize] = useState({ length: '', width: '', unit: 'ft', wastage: 10 })
  const [loading, setLoading] = useState(true)
  const [enquiryOpen, setEnquiryOpen] = useState(false)
  const [lightboxIdx, setLightboxIdx] = useState(null)
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [enquiryError, setEnquiryError] = useState('')

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { setLightboxIdx(null); setEnquiryOpen(false) }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    setLoading(true)
    setActiveImg(0)
    setCalcSize({ length: '', width: '', unit: 'ft', wastage: 10 })
    getProduct(id)
      .then((p) => {
        setProduct(p)
        getProducts({ category: p.category_id, limit: 4 })
          .then((d) => setRelated((d.products || []).filter((r) => r.id !== p.id).slice(0, 3)))
          .catch(() => {})
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false))
  }, [id])

  const handleEnquiry = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setEnquiryError('')
    try {
      await submitEnquiry({ ...form, product_id: id })
      setSubmitted(true)
      setForm({ name: '', phone: '', email: '', message: '' })
    } catch {
      setEnquiryError('Something went wrong. Please try again or call us directly.')
    } finally { setSubmitting(false) }
  }

  if (loading) return (
    <div style={{ paddingTop: 140, textAlign: 'center', minHeight: '60vh', color: '#888' }}>Loading…</div>
  )
  if (!product) return (
    <div style={{ paddingTop: 140, textAlign: 'center', minHeight: '60vh' }}>
      <p style={{ color: '#888', marginBottom: 24 }}>Product not found.</p>
      <Link to="/products" className="btn-gold">Back to Products</Link>
    </div>
  )

  const images = product.ProductImages || []
  const specs = [
    { label: 'SKU', value: product.sku },
    { label: 'Material', value: product.material },
    { label: 'Finish', value: product.finish },
    { label: 'Thickness', value: product.thickness_mm ? `${product.thickness_mm} mm` : null },
    { label: 'Size', value: product.length_cm && product.width_cm ? `${product.length_cm} × ${product.width_cm} cm` : null },
    { label: 'Unit', value: product.unit },
    { label: 'Category', value: product.Category?.name },
  ].filter((s) => s.value)

  return (
    <div style={{ paddingTop: 112 }}>
      <div className="container" style={{ padding: '32px 24px 80px' }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32, fontSize: 13, color: '#888' }}>
          <Link to="/products" style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#888', textDecoration: 'none' }}>
            <ArrowLeft size={14} /> Products
          </Link>
          <span>/</span>
          <span style={{ color: '#1A2B3C' }}>{product.name}</span>
        </div>

        {/* Main layout */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 64, marginBottom: 80 }}>

          {/* Image gallery / Floor preview */}
          <div>
            {/* View mode tab strip */}
            <div style={{ display: 'flex', gap: 0, marginBottom: 12, border: '1px solid #EDE7DA', borderRadius: 4, overflow: 'hidden' }}>
              {[
                { key: 'gallery', label: 'Photos' },
                { key: 'preview2d', label: '2D Floor Preview' },
              ].map(({ key, label }) => (
                <button key={key} onClick={() => setViewMode(key)}
                  style={{
                    flex: 1, padding: '10px 0', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 500,
                    background: viewMode === key ? '#C4624A' : '#fff',
                    color: viewMode === key ? '#fff' : '#888',
                    letterSpacing: 0.5, transition: 'all 0.15s',
                  }}>
                  {key === 'preview2d' && <Eye size={12} style={{ marginRight: 6, verticalAlign: 'middle' }} />}
                  {label}
                </button>
              ))}
            </div>

            {viewMode === 'gallery' ? (
              <>
                <div style={{ position: 'relative', background: '#F5F0E8', aspectRatio: '1/1', overflow: 'hidden', marginBottom: 12 }}>
                  {images.length > 0 ? (
                    <img key={activeImg} src={images[activeImg]?.image_url} alt={images[activeImg]?.alt_text || product.name}
                      className="gallery-img"
                      style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'zoom-in' }}
                      onClick={() => setLightboxIdx(activeImg)} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Box size={80} style={{ color: '#C9A84C', opacity: 0.3 }} />
                    </div>
                  )}
                  {images.length > 1 && (
                    <>
                      <button onClick={() => setActiveImg((i) => (i - 1 + images.length) % images.length)}
                        style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.9)', border: 'none', cursor: 'pointer', padding: 8 }}>
                        <ChevronLeft size={18} />
                      </button>
                      <button onClick={() => setActiveImg((i) => (i + 1) % images.length)}
                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.9)', border: 'none', cursor: 'pointer', padding: 8 }}>
                        <ChevronRight size={18} />
                      </button>
                    </>
                  )}
                </div>
                {images.length > 1 && (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {images.map((img, i) => (
                      <button key={i} onClick={() => setActiveImg(i)}
                        style={{ width: 72, height: 72, border: `2px solid ${i === activeImg ? '#C9A84C' : '#EDE7DA'}`, padding: 0, cursor: 'pointer', overflow: 'hidden', transition: 'border-color 0.2s' }}>
                        <img src={img.image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <TopDownPreview
                floorUrl={images[0]?.image_url || null}
                tileWidthCm={product.width_cm}
                tileLengthCm={product.length_cm}
                productName={product.name}
                finish={product.finish}
                style={{ borderRadius: 4, overflow: 'hidden' }}
              />
            )}
          </div>

          {/* Product info */}
          <div>
            <p style={{ color: '#C9A84C', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>
              {product.Category?.name}
            </p>
            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(24px,3vw,40px)', margin: '0 0 8px', fontWeight: 400 }}>
              {product.name}
            </h1>
            <p style={{ fontSize: 12, color: '#888', marginBottom: 20 }}>SKU: {product.sku}</p>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 16 }}>
              {parseFloat(product.price_per_sqft) > 0 ? (
                <>
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: 36, color: '#C4624A' }}>
                    ₹{parseFloat(product.price_per_sqft).toLocaleString('en-IN')}
                  </span>
                  <span style={{ fontSize: 13, color: '#888' }}>per sqft</span>
                </>
              ) : (
                <span style={{ fontSize: 16, color: '#888', fontStyle: 'italic' }}>Price on Request</span>
              )}
            </div>

            <div style={{ marginBottom: 24 }}><StockBadge inv={product.Inventory} /></div>

            {product.description && (
              <p style={{ fontSize: 14, color: '#6B6560', lineHeight: 1.8, marginBottom: 28, borderBottom: '1px solid #EDE7DA', paddingBottom: 28 }}>
                {product.description}
              </p>
            )}

            {/* Specs */}
            <div style={{ marginBottom: 32 }}>
              <p style={{ fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: '#888', marginBottom: 16 }}>Specifications</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {specs.map(({ label, value }) => (
                  <div key={label} style={{ padding: '10px 14px', background: '#F5F0E8' }}>
                    <p style={{ fontSize: 10, color: '#888', textTransform: 'uppercase', letterSpacing: 1, margin: '0 0 4px' }}>{label}</p>
                    <p style={{ fontSize: 13, color: '#1A2B3C', margin: 0, fontWeight: 500 }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tile Calculator */}
            {(() => {
              const hasDims = product.length_cm && product.width_cm
              const l = parseFloat(calcSize.length), w = parseFloat(calcSize.width)
              let result = null
              if (hasDims && l > 0 && w > 0) {
                const roomSqFt  = calcSize.unit === 'ft' ? l * w : l * w * 10.764
                const tileSqFt  = (product.length_cm / 30.48) * (product.width_cm / 30.48)
                const base      = Math.ceil(roomSqFt / tileSqFt)
                const withWaste = Math.ceil(base * (1 + calcSize.wastage / 100))
                const cost      = Math.ceil(roomSqFt * (1 + calcSize.wastage / 100) * parseFloat(product.price_per_sqft || 0))
                result = { roomSqFt: roomSqFt.toFixed(1), base, withWaste, cost }
              }
              return (
                <div style={{ marginBottom: 32, background: '#F5F0E8', padding: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <Calculator size={15} style={{ color: '#C9A84C' }} />
                    <p style={{ fontSize: 13, fontWeight: 600, margin: 0, color: '#1A2B3C' }}>Tile Calculator</p>
                  </div>
                  <p style={{ fontSize: 12, color: '#6B6560', margin: '0 0 16px' }}>Enter your room size to find out how many tiles you need.</p>

                  {!hasDims && (
                    <p style={{ fontSize: 12, color: '#888', margin: 0 }}>Tile dimensions not available for this product.</p>
                  )}

                  {hasDims && (
                    <>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                        <div>
                          <label style={{ fontSize: 10, color: '#888', display: 'block', marginBottom: 4, letterSpacing: 1, textTransform: 'uppercase' }}>Length</label>
                          <input type="number" min="0" placeholder="e.g. 15" value={calcSize.length}
                            onChange={(e) => setCalcSize((s) => ({ ...s, length: e.target.value }))}
                            className="input-base" style={{ padding: '8px 10px' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: 10, color: '#888', display: 'block', marginBottom: 4, letterSpacing: 1, textTransform: 'uppercase' }}>Width</label>
                          <input type="number" min="0" placeholder="e.g. 12" value={calcSize.width}
                            onChange={(e) => setCalcSize((s) => ({ ...s, width: e.target.value }))}
                            className="input-base" style={{ padding: '8px 10px' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: 10, color: '#888', display: 'block', marginBottom: 4, letterSpacing: 1, textTransform: 'uppercase' }}>Unit</label>
                          <select value={calcSize.unit} onChange={(e) => setCalcSize((s) => ({ ...s, unit: e.target.value }))}
                            className="input-base" style={{ padding: '8px 10px' }}>
                            <option value="ft">Feet</option>
                            <option value="m">Meters</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ fontSize: 10, color: '#888', display: 'block', marginBottom: 4, letterSpacing: 1, textTransform: 'uppercase' }}>Wastage %</label>
                          <input type="number" min="0" max="30" value={calcSize.wastage}
                            onChange={(e) => setCalcSize((s) => ({ ...s, wastage: Math.max(0, Math.min(30, Math.round(parseFloat(e.target.value)) || 0)) }))}
                            className="input-base" style={{ padding: '8px 10px' }} />
                        </div>
                      </div>

                      {result ? (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(120px,1fr))', gap: 10 }}>
                          {[
                            { label: 'Room Area', value: `${result.roomSqFt} sq ft`, sub: null, gold: false },
                            { label: `Tiles Needed`, value: `${result.withWaste}`, sub: `incl. ${calcSize.wastage}% wastage`, gold: true },
                            ...(parseFloat(product.price_per_sqft) > 0
                              ? [{ label: 'Est. Cost', value: `₹${result.cost.toLocaleString('en-IN')}`, sub: 'approx.', gold: false }]
                              : []),
                          ].map(({ label, value, sub, gold }) => (
                            <div key={label} style={{ background: '#fff', border: `1px solid ${gold ? '#C9A84C' : '#EDE7DA'}`, padding: '12px 14px', textAlign: 'center' }}>
                              <p style={{ fontSize: 10, color: '#888', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: 1 }}>{label}</p>
                              <p style={{ fontSize: 20, fontFamily: 'var(--font-heading)', color: gold ? '#C9A84C' : '#1C1C1C', margin: '0 0 2px', fontWeight: 400 }}>{value}</p>
                              {sub && <p style={{ fontSize: 10, color: '#888', margin: 0 }}>{sub}</p>}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p style={{ fontSize: 12, color: '#888', margin: 0, textAlign: 'center', padding: '8px 0' }}>Enter room length and width above to calculate</p>
                      )}
                    </>
                  )}
                </div>
              )
            })()}

            {/* Actions */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn-gold" style={{ flex: 1, minWidth: 140 }} onClick={() => setEnquiryOpen(true)}>
                <MessageSquare size={14} /> Send Enquiry
              </button>
              <Link to={`/visualizer?product=${product.id}`} className="btn-outline" style={{ flex: 1, justifyContent: 'center', minWidth: 100 }}>
                Try in 3D
              </Link>
              <Link to={`/room-upload?product=${product.id}`} className="btn-outline" style={{ flex: 1, justifyContent: 'center', minWidth: 120 }}>
                <Upload size={13} /> Try on Room
              </Link>
              <a href={`https://wa.me/?text=${encodeURIComponent(`Hi, I'm interested in ${product.name} – ${window.location.href}`)}`}
                target="_blank" rel="noopener noreferrer" className="btn-outline"
                style={{ flex: 1, justifyContent: 'center', minWidth: 120 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                  <path d="M11.976 2C6.456 2 2 6.455 2 11.976c0 1.896.52 3.666 1.426 5.189L2 22l4.969-1.398A9.934 9.934 0 0011.976 22C17.496 22 22 17.545 22 12.024 22 6.502 17.496 2 11.976 2zm0 18.153a8.14 8.14 0 01-4.396-1.283l-.315-.187-3.258.917.927-3.167-.206-.326a8.14 8.14 0 01-1.251-4.11c0-4.502 3.65-8.153 8.153-8.153 4.503 0 8.154 3.651 8.154 8.153 0 4.501-3.651 8.156-8.154 8.156z"/>
                </svg>
                Share
              </a>
            </div>

            <a href={`tel:${(settings?.phone||'').replace(/\s/g,'')}`} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 20, color: '#888', fontSize: 13, textDecoration: 'none' }}>
              <Phone size={13} style={{ color: '#C9A84C' }} /> Call us: {settings?.phone || '+91 98765 43210'}
            </a>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 32, margin: '0 0 32px', fontWeight: 400 }}>You May Also Like</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 24 }}>
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>

      {/* Enquiry modal */}
      {enquiryOpen && (
        <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div className="modal-panel" style={{ background: '#fff', width: '100%', maxWidth: 480, padding: 40, position: 'relative' }}>
            <button onClick={() => { setEnquiryOpen(false); setSubmitted(false) }}
              style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#888' }}>×</button>
            {submitted ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <div style={{ width: 56, height: 56, background: '#d1fae5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                  <span style={{ fontSize: 24 }}>✓</span>
                </div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 24, marginBottom: 12 }}>Enquiry Sent!</h3>
                <p style={{ color: '#888', fontSize: 14 }}>We'll get back to you within 24 hours.</p>
                <button className="btn-gold" style={{ marginTop: 24 }} onClick={() => { setEnquiryOpen(false); setSubmitted(false) }}>Close</button>
              </div>
            ) : (
              <>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 26, marginBottom: 8 }}>Send Enquiry</h3>
                <p style={{ color: '#888', fontSize: 13, marginBottom: 28 }}>About: <strong>{product.name}</strong></p>
                <form onSubmit={handleEnquiry} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <input className="input-base" placeholder="Your Name *" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  <input className="input-base" placeholder="Phone Number *" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  <input className="input-base" placeholder="Email (optional)" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  <textarea className="input-base" placeholder="Message" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} style={{ resize: 'vertical' }} />
                  <button className="btn-gold" type="submit" disabled={submitting}>
                    {submitting ? 'Sending…' : 'Send Enquiry'}
                  </button>
                  {enquiryError && (
                    <p style={{ color: '#dc2626', fontSize: 14, marginTop: 8, textAlign: 'center' }}>{enquiryError}</p>
                  )}
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxIdx !== null && (
        <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}
          onClick={() => setLightboxIdx(null)}>
          {images.length > 1 && (
            <button onClick={(e) => { e.stopPropagation(); setLightboxIdx((i) => (i - 1 + images.length) % images.length) }}
              style={{ position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.12)', border: 'none', cursor: 'pointer', padding: 12, color: '#fff', display: 'flex' }}>
              <ChevronLeft size={24} />
            </button>
          )}
          <img src={images[lightboxIdx]?.image_url} alt=""
            style={{ maxHeight: '85vh', maxWidth: '90vw', objectFit: 'contain', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}
            onClick={(e) => e.stopPropagation()} />
          {images.length > 1 && (
            <button onClick={(e) => { e.stopPropagation(); setLightboxIdx((i) => (i + 1) % images.length) }}
              style={{ position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.12)', border: 'none', cursor: 'pointer', padding: 12, color: '#fff', display: 'flex' }}>
              <ChevronRight size={24} />
            </button>
          )}
          <button onClick={() => setLightboxIdx(null)}
            style={{ position: 'absolute', top: 20, right: 20, background: 'rgba(255,255,255,0.12)', border: 'none', cursor: 'pointer', fontSize: 22, color: '#fff', padding: '4px 12px', lineHeight: 1 }}>×</button>
        </div>
      )}
    </div>
  )
}
