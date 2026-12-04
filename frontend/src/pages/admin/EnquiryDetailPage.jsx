import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import api from '../../services/api'

const STATUS_OPTIONS = ['new', 'in_progress', 'resolved', 'closed']
const STATUS_COLORS = {
  new:         { color: '#C9A84C', bg: '#fef9ec' },
  in_progress: { color: '#3b82f6', bg: '#eff6ff' },
  resolved:    { color: '#10b981', bg: '#d1fae5' },
  closed:      { color: '#6b7280', bg: '#f3f4f6' },
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: 16, padding: '10px 0', borderBottom: '1px solid #F3F4F6' }}>
      <span style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#9CA3AF', width: 120, flexShrink: 0, paddingTop: 1 }}>{label}</span>
      <span style={{ fontSize: 13, color: '#1C1C1C' }}>{value || <span style={{ color: '#D1D5DB' }}>—</span>}</span>
    </div>
  )
}

export default function EnquiryDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [enquiry, setEnquiry] = useState(null)
  const [loading, setLoading] = useState(true)
  const [noteText, setNoteText] = useState('')
  const [addingNote, setAddingNote] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const load = () => {
    setLoading(true)
    api.get(`/enquiries/${id}`).then((r) => setEnquiry(r.data.data)).catch(() => navigate('/admin/enquiries')).finally(() => setLoading(false))
  }
  useEffect(load, [id])

  const handleStatusChange = async (newStatus) => {
    setUpdatingStatus(true)
    try {
      await api.put(`/enquiries/${id}/status`, { status: newStatus })
      setEnquiry((e) => ({ ...e, status: newStatus }))
    } catch { alert('Status update failed') }
    finally { setUpdatingStatus(false) }
  }

  const handleAddNote = async (e) => {
    e.preventDefault()
    if (!noteText.trim()) return
    setAddingNote(true)
    try {
      await api.post(`/enquiries/${id}/notes`, { note: noteText })
      setNoteText('')
      load()
    } catch { alert('Failed to add note') }
    finally { setAddingNote(false) }
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#888' }}>Loading…</div>
  if (!enquiry) return null

  const sc = STATUS_COLORS[enquiry.status] || STATUS_COLORS.new
  const formatDate = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

  return (
    <div style={{ maxWidth: 900 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <button onClick={() => navigate('/admin/enquiries')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
          <ArrowLeft size={16} /> Back
        </button>
        <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>Enquiry #{enquiry.id}</h1>
        <span style={{ fontSize: 12, padding: '4px 12px', borderRadius: 20, background: sc.bg, color: sc.color, fontWeight: 500, textTransform: 'capitalize' }}>
          {enquiry.status.replace('_', ' ')}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
        {/* Left: details + notes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Customer Info */}
          <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 16px', color: '#374151' }}>Customer Information</h3>
            <InfoRow label="Name" value={enquiry.name} />
            <InfoRow label="Phone" value={enquiry.phone} />
            <InfoRow label="Email" value={enquiry.email} />
            <InfoRow label="Product" value={enquiry.Product?.name} />
            <InfoRow label="Submitted" value={formatDate(enquiry.created_at)} />
          </div>

          {/* Message */}
          {enquiry.message && (
            <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 24 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: '#374151' }}>Message</h3>
              <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap' }}>{enquiry.message}</p>
            </div>
          )}

          {/* Notes */}
          <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 24 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 16px', color: '#374151' }}>
              Admin Notes <span style={{ color: '#9CA3AF', fontWeight: 400 }}>({enquiry.EnquiryNotes?.length || 0})</span>
            </h3>

            {/* Note list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
              {(!enquiry.EnquiryNotes || enquiry.EnquiryNotes.length === 0) ? (
                <p style={{ fontSize: 13, color: '#9CA3AF', fontStyle: 'italic' }}>No notes yet.</p>
              ) : enquiry.EnquiryNotes.map((note) => (
                <div key={note.id} style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', padding: '12px 16px' }}>
                  <p style={{ margin: 0, fontSize: 13, color: '#374151', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{note.note}</p>
                  <p style={{ margin: '8px 0 0', fontSize: 11, color: '#9CA3AF' }}>
                    {note.User?.name || 'Admin'} · {formatDate(note.created_at)}
                  </p>
                </div>
              ))}
            </div>

            {/* Add note form */}
            <form onSubmit={handleAddNote} style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
              <textarea className="input-base" value={noteText} onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add a note…" rows={3} style={{ flex: 1, resize: 'vertical' }} />
              <button type="submit" disabled={addingNote || !noteText.trim()} className="btn-gold"
                style={{ padding: '10px 14px', flexShrink: 0, justifyContent: 'center' }}>
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>

        {/* Right: status control */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 16px', color: '#374151' }}>Update Status</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {STATUS_OPTIONS.map((s) => {
                const c = STATUS_COLORS[s]
                const isActive = enquiry.status === s
                return (
                  <button key={s} onClick={() => !isActive && handleStatusChange(s)} disabled={updatingStatus || isActive}
                    style={{ padding: '10px 14px', border: `2px solid ${isActive ? c.color : '#E5E7EB'}`, background: isActive ? c.bg : '#fff', color: isActive ? c.color : '#374151', cursor: isActive ? 'default' : 'pointer', fontSize: 13, fontWeight: isActive ? 600 : 400, textTransform: 'capitalize', textAlign: 'left', borderRadius: 4, transition: 'all 0.15s' }}>
                    {s.replace('_', ' ')}
                    {isActive && <span style={{ float: 'right', fontSize: 10 }}>✓ Current</span>}
                  </button>
                )
              })}
            </div>
          </div>

          {enquiry.Product && (
            <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 20 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px', color: '#374151' }}>Enquired Product</h3>
              <p style={{ fontSize: 13, fontWeight: 500, margin: 0 }}>{enquiry.Product.name}</p>
              <p style={{ fontSize: 11, color: '#9CA3AF', margin: '4px 0 0' }}>SKU: {enquiry.Product.sku}</p>
              <p style={{ fontSize: 13, color: '#C9A84C', margin: '8px 0 0', fontWeight: 500 }}>
                {parseFloat(enquiry.Product.price_per_sqft) > 0
                  ? `₹${parseFloat(enquiry.Product.price_per_sqft).toLocaleString('en-IN')} / sqft`
                  : 'Price on Request'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
