import { useEffect, useRef, useState } from 'react'
import { Plus, Pencil, Trash2, X, ImagePlus } from 'lucide-react'
import api from '../../services/api'

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: '#fff', width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid #E5E7EB' }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888' }}><X size={20} /></button>
        </div>
        <div style={{ padding: 24 }}>{children}</div>
      </div>
    </div>
  )
}

const emptyForm = { name: '', description: '', parent_id: '', is_active: true, image_url: '' }

export default function CategoriesPage() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading]       = useState(true)
  const [modal, setModal]           = useState(null)  // null | 'add' | 'edit'
  const [form, setForm]             = useState(emptyForm)
  const [editId, setEditId]         = useState(null)
  const [saving, setSaving]         = useState(false)
  const [error, setError]           = useState('')
  const [imageFile, setImageFile]   = useState(null)   // File object for new upload
  const [previewUrl, setPreviewUrl] = useState('')     // local blob URL for preview
  const fileInputRef                = useRef(null)

  const load = () => {
    setLoading(true)
    api.get('/categories').then((r) => setCategories(r.data.data || [])).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const resetImageState = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setImageFile(null)
    setPreviewUrl('')
  }

  const openAdd = () => {
    resetImageState()
    setForm(emptyForm)
    setEditId(null)
    setError('')
    setModal('add')
  }

  const openEdit = (cat) => {
    resetImageState()
    setForm({ name: cat.name, description: cat.description || '', parent_id: cat.parent_id || '', is_active: !!cat.is_active, image_url: cat.image_url || '' })
    setEditId(cat.id)
    setError('')
    setModal('edit')
  }

  const closeModal = () => { resetImageState(); setModal(null) }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { setError('Please select an image file (JPG, PNG, WEBP)'); return }
    if (file.size > 10 * 1024 * 1024) { setError('Image must be under 10 MB'); return }
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setError('')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (imageFile) {
        // Send as multipart/form-data so multer can process the file
        const fd = new FormData()
        fd.append('name', form.name)
        fd.append('description', form.description)
        fd.append('parent_id', form.parent_id || '')
        fd.append('is_active', form.is_active)
        fd.append('image', imageFile)
        if (modal === 'edit') {
          await api.put(`/categories/${editId}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        } else {
          await api.post('/categories', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        }
      } else {
        // No new file — send plain JSON (existing image_url is preserved on backend)
        const payload = { ...form, parent_id: form.parent_id || null }
        if (modal === 'edit') {
          await api.put(`/categories/${editId}`, payload)
        } else {
          await api.post('/categories', payload)
        }
      }
      closeModal()
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save category')
    } finally { setSaving(false) }
  }

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete "${cat.name}"?`)) return
    try {
      await api.delete(`/categories/${cat.id}`)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed')
    }
  }

  const topLevel = categories.filter((c) => !c.parent_id)
  const getChildren = (parentId) => categories.filter((c) => c.parent_id === parentId)

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>Categories</h1>
          <p style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>{categories.length} categories</p>
        </div>
        <button className="btn-gold" onClick={openAdd}><Plus size={15} /> Add Category</button>
      </div>

      <div style={{ background: '#fff', border: '1px solid #E5E7EB' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
              {['Image', 'Name', 'Parent', 'Slug', 'Products', 'Status', 'Actions'].map((h) => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#6B7280', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <tr key={i}><td colSpan={7} style={{ padding: 20, background: '#F9FAFB' }}>&nbsp;</td></tr>)
            ) : categories.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: '40px 16px', textAlign: 'center', color: '#9CA3AF' }}>No categories yet.</td></tr>
            ) : categories.map((cat) => (
              <tr key={cat.id} style={{ borderBottom: '1px solid #F3F4F6' }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#FAFAFA'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#fff'}
              >
                <td style={{ padding: '10px 16px', width: 56 }}>
                  {cat.image_url
                    ? <img src={cat.image_url} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4, border: '1px solid #E5E7EB' }} />
                    : <div style={{ width: 40, height: 40, background: '#F3F4F6', borderRadius: 4, border: '1px dashed #D1D5DB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ImagePlus size={14} style={{ color: '#D1D5DB' }} />
                      </div>
                  }
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <span style={{ fontWeight: 500, color: '#1C1C1C', paddingLeft: cat.parent_id ? 20 : 0 }}>
                    {cat.parent_id && <span style={{ color: '#D1D5DB', marginRight: 6 }}>↳</span>}
                    {cat.name}
                  </span>
                </td>
                <td style={{ padding: '14px 16px', color: '#6B7280' }}>
                  {cat.parent_id ? categories.find((c) => c.id === cat.parent_id)?.name || '—' : <span style={{ color: '#D1D5DB' }}>—</span>}
                </td>
                <td style={{ padding: '14px 16px', color: '#9CA3AF', fontSize: 12, fontFamily: 'monospace' }}>{cat.slug}</td>
                <td style={{ padding: '14px 16px', color: '#374151' }}>{cat.product_count ?? 0}</td>
                <td style={{ padding: '14px 16px' }}>
                  <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 2, background: cat.is_active ? '#d1fae5' : '#fee2e2', color: cat.is_active ? '#065f46' : '#991b1b' }}>
                    {cat.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => openEdit(cat)} style={{ background: '#EFF6FF', border: 'none', cursor: 'pointer', padding: '6px 10px', color: '#3b82f6', borderRadius: 4 }}><Pencil size={13} /></button>
                    <button onClick={() => handleDelete(cat)} style={{ background: '#FEF2F2', border: 'none', cursor: 'pointer', padding: '6px 10px', color: '#ef4444', borderRadius: 4 }}><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === 'edit' ? 'Edit Category' : 'Add Category'} onClose={closeModal}>
          {error && <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', padding: '10px 14px', marginBottom: 16, fontSize: 13, borderRadius: 4 }}>{error}</div>}
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#6B7280', marginBottom: 6 }}>Name <span style={{ color: '#ef4444' }}>*</span></label>
              <input className="input-base" name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Marble" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#6B7280', marginBottom: 6 }}>Parent Category</label>
              <select className="input-base" name="parent_id" value={form.parent_id} onChange={handleChange}>
                <option value="">None (top level)</option>
                {categories.filter((c) => c.id !== editId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#6B7280', marginBottom: 6 }}>Description</label>
              <textarea className="input-base" name="description" value={form.description} onChange={handleChange} rows={3} style={{ resize: 'vertical' }} />
            </div>

            {/* Image upload */}
            <div>
              <label style={{ display: 'block', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#6B7280', marginBottom: 8 }}>Category Image</label>

              {/* Preview area */}
              {(previewUrl || form.image_url) && (
                <div style={{ marginBottom: 10, position: 'relative', display: 'inline-block' }}>
                  <img
                    src={previewUrl || form.image_url}
                    alt="category preview"
                    style={{ width: 160, height: 100, objectFit: 'cover', borderRadius: 4, border: '1px solid #E5E7EB', display: 'block' }}
                  />
                  {previewUrl && (
                    <span style={{ position: 'absolute', top: 4, right: 4, background: '#10b981', color: '#fff', fontSize: 9, padding: '2px 6px', borderRadius: 2, letterSpacing: 0.5 }}>
                      NEW
                    </span>
                  )}
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleImageChange}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 4, cursor: 'pointer', fontSize: 12, color: '#374151' }}>
                <ImagePlus size={14} />
                {form.image_url || previewUrl ? 'Replace Image' : 'Upload Image'}
              </button>
              <p style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>JPG, PNG or WEBP · max 10 MB</p>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13 }}>
              <input type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange} style={{ width: 15, height: 15, accentColor: '#C9A84C' }} />
              Active (visible on website)
            </label>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8, borderTop: '1px solid #E5E7EB' }}>
              <button type="button" onClick={closeModal} className="btn-outline">Cancel</button>
              <button type="submit" className="btn-gold" disabled={saving} style={{ justifyContent: 'center', minWidth: 100 }}>
                {saving ? 'Saving…' : modal === 'edit' ? 'Save' : 'Create'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
