import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Upload, X, Star } from 'lucide-react'
import api from '../../services/api'

const FINISH_OPTIONS = ['Polished', 'Matt', 'Honed', 'Brushed', 'Sandblasted', 'Leathered', 'Flamed']
const MATERIAL_OPTIONS = ['Marble', 'Granite', 'Vitrified Tiles', 'Ceramic Tiles', 'Porcelain Tiles', 'Natural Stone', 'Sandstone', 'Limestone']

function Field({ label, required, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#6B7280', marginBottom: 6, fontWeight: 600 }}>
        {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
      </label>
      {children}
    </div>
  )
}

export default function ProductFormPage() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '', sku: '', category_id: '', description: '',
    price_per_sqft: '', unit: 'sqft', finish: '', material: '',
    thickness_mm: '', length_cm: '', width_cm: '',
    is_active: true, is_featured: false,
  })
  const [images, setImages] = useState([])        // existing images (edit mode)
  const [newFiles, setNewFiles] = useState([])    // FileList items to upload
  const [primaryImageId, setPrimaryImageId] = useState(null)

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data.data || []))
    if (isEdit) {
      setLoading(true)
      api.get(`/products/${id}`)
        .then((r) => {
          const p = r.data.data
          setForm({
            name: p.name || '', sku: p.sku || '', category_id: p.category_id || '',
            description: p.description || '',
            price_per_sqft: parseFloat(p.price_per_sqft) > 0 ? p.price_per_sqft : '',
            unit: p.unit || 'sqft', finish: p.finish || '', material: p.material || '',
            thickness_mm: p.thickness_mm || '', length_cm: p.length_cm || '',
            width_cm: p.width_cm || '', is_active: !!p.is_active, is_featured: !!p.is_featured,
          })
          setImages(p.ProductImages || [])
          const primary = (p.ProductImages || []).find((img) => img.is_primary)
          if (primary) setPrimaryImageId(primary.id)
        })
        .finally(() => setLoading(false))
    }
  }, [id])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleFiles = (e) => {
    const files = Array.from(e.target.files)
    setNewFiles((prev) => [...prev, ...files])
    e.target.value = ''
  }

  const removeNewFile = (idx) => setNewFiles((prev) => prev.filter((_, i) => i !== idx))

  const removeExistingImage = async (imgId) => {
    if (!window.confirm('Remove this image?')) return
    try {
      await api.delete(`/products/${id}/images/${imgId}`)
      setImages((prev) => prev.filter((img) => img.id !== imgId))
    } catch { alert('Failed to remove image') }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'price_per_sqft') {
          fd.append(k, v === '' || v === null || v === undefined ? '0' : v)
        } else if (v !== '' && v !== null && v !== undefined) {
          fd.append(k, v)
        }
      })
      newFiles.forEach((f) => fd.append('images', f))

      let res
      if (isEdit) {
        res = await api.put(`/products/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      } else {
        res = await api.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      }
      navigate('/admin/products')
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed. Please try again.')
    } finally { setSaving(false) }
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#888' }}>Loading…</div>

  return (
    <div style={{ maxWidth: 900 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <button onClick={() => navigate('/admin/products')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
          <ArrowLeft size={16} /> Back
        </button>
        <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
      </div>

      {error && (
        <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', padding: '12px 16px', marginBottom: 20, fontSize: 13, borderRadius: 4 }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* Left column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, margin: 0, color: '#374151' }}>Basic Information</h3>

              <Field label="Product Name" required>
                <input className="input-base" name="name" value={form.name} onChange={handleChange} required placeholder="e.g. White Statuario Marble" />
              </Field>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="SKU">
                  {form.sku ? (
                    <div className="input-base" style={{ background: '#F9FAFB', color: '#6B7280', cursor: 'default', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#374151', letterSpacing: 1 }}>{form.sku}</span>
                    </div>
                  ) : (
                    <div className="input-base" style={{ background: '#F9FAFB', color: '#9CA3AF', cursor: 'default', fontStyle: 'italic' }}>
                      Auto-generated on save
                    </div>
                  )}
                </Field>
                <Field label="Category" required>
                  <select className="input-base" name="category_id" value={form.category_id} onChange={handleChange} required>
                    <option value="">Select…</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </Field>
              </div>

              <Field label="Description">
                <textarea className="input-base" name="description" value={form.description} onChange={handleChange} rows={4} placeholder="Describe the product…" style={{ resize: 'vertical' }} />
              </Field>
            </div>

            <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, margin: 0, color: '#374151' }}>Pricing & Unit</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Price per sqft (₹)">
                  <input className="input-base" name="price_per_sqft" type="number" step="0.01" min="0" value={form.price_per_sqft} onChange={handleChange} placeholder="Optional (leave blank if hidden)" />
                </Field>
                <Field label="Unit">
                  <select className="input-base" name="unit" value={form.unit} onChange={handleChange}>
                    {['sqft', 'box', 'slab', 'piece'].map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </Field>
              </div>
            </div>

            <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, margin: 0, color: '#374151' }}>Specifications</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Finish">
                  <select className="input-base" name="finish" value={form.finish} onChange={handleChange}>
                    <option value="">Select…</option>
                    {(form.finish && !FINISH_OPTIONS.includes(form.finish)
                      ? [...FINISH_OPTIONS, form.finish]
                      : FINISH_OPTIONS
                    ).map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </Field>
                <Field label="Material">
                  <select className="input-base" name="material" value={form.material} onChange={handleChange}>
                    <option value="">Select…</option>
                    {(form.material && !MATERIAL_OPTIONS.includes(form.material)
                      ? [...MATERIAL_OPTIONS, form.material]
                      : MATERIAL_OPTIONS
                    ).map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </Field>
                <Field label="Thickness (mm)">
                  <input className="input-base" name="thickness_mm" type="number" step="0.01" min="0" value={form.thickness_mm} onChange={handleChange} placeholder="18.00" />
                </Field>
                <Field label="Length (cm)">
                  <input className="input-base" name="length_cm" type="number" step="0.01" min="0" value={form.length_cm} onChange={handleChange} placeholder="60.00" />
                </Field>
                <Field label="Width (cm)">
                  <input className="input-base" name="width_cm" type="number" step="0.01" min="0" value={form.width_cm} onChange={handleChange} placeholder="60.00" />
                </Field>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 24 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, margin: 0, color: '#374151', marginBottom: 18 }}>Visibility</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[{ name: 'is_active', label: 'Active (visible on website)' }, { name: 'is_featured', label: 'Featured (shown on homepage)' }].map(({ name, label }) => (
                  <label key={name} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13 }}>
                    <input type="checkbox" name={name} checked={form[name]} onChange={handleChange}
                      style={{ width: 16, height: 16, accentColor: '#C9A84C' }} />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 24 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, margin: 0, color: '#374151', marginBottom: 16 }}>Product Images</h3>
              <p style={{ fontSize: 11, color: '#9CA3AF', marginBottom: 16 }}>Upload JPG, PNG or WebP. First image becomes primary if none set.</p>

              {/* Existing images */}
              {images.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 12 }}>
                  {images.map((img) => (
                    <div key={img.id} style={{ position: 'relative', aspectRatio: '1', overflow: 'hidden', border: `2px solid ${img.is_primary ? '#C9A84C' : '#E5E7EB'}` }}>
                      <img src={img.image_url} alt={img.alt_text} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      {img.is_primary && (
                        <div style={{ position: 'absolute', top: 4, left: 4, background: '#C9A84C', color: '#fff', fontSize: 9, padding: '2px 5px', borderRadius: 2 }}>PRIMARY</div>
                      )}
                      <button type="button" onClick={() => removeExistingImage(img.id)}
                        style={{ position: 'absolute', top: 4, right: 4, background: 'rgba(0,0,0,0.6)', border: 'none', cursor: 'pointer', color: '#fff', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* New file previews */}
              {newFiles.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 12 }}>
                  {newFiles.map((f, i) => (
                    <div key={i} style={{ position: 'relative', aspectRatio: '1', overflow: 'hidden', border: '2px solid #d1fae5' }}>
                      <img src={URL.createObjectURL(f)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <div style={{ position: 'absolute', top: 4, left: 4, background: '#10b981', color: '#fff', fontSize: 9, padding: '2px 5px', borderRadius: 2 }}>NEW</div>
                      <button type="button" onClick={() => removeNewFile(i)}
                        style={{ position: 'absolute', top: 4, right: 4, background: 'rgba(0,0,0,0.6)', border: 'none', cursor: 'pointer', color: '#fff', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, border: '2px dashed #E5E7EB', padding: 24, cursor: 'pointer', background: '#FAFAFA', transition: 'border-color 0.2s' }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = '#C9A84C'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = '#E5E7EB'}
              >
                <Upload size={20} style={{ color: '#9CA3AF' }} />
                <span style={{ fontSize: 12, color: '#6B7280' }}>Click to upload images</span>
                <input type="file" accept="image/*" multiple onChange={handleFiles} style={{ display: 'none' }} />
              </label>
            </div>
          </div>
        </div>

        {/* Footer buttons */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 24, paddingTop: 20, borderTop: '1px solid #E5E7EB' }}>
          <button type="button" onClick={() => navigate('/admin/products')} className="btn-outline">Cancel</button>
          <button type="submit" className="btn-gold" disabled={saving} style={{ justifyContent: 'center', minWidth: 120 }}>
            {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  )
}
