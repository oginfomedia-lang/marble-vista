import { useEffect, useState } from 'react'
import { AlertTriangle, X, ArrowUp, ArrowDown, Minus } from 'lucide-react'
import api from '../../services/api'

function StockModal({ item, onClose, onSaved }) {
  const [type, setType] = useState('add')
  const [quantity, setQuantity] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await api.put(`/inventory/${item.product_id}`, { type, quantity: parseFloat(quantity), notes })
      onSaved()
      onClose()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update stock')
    } finally { setSaving(false) }
  }

  const qty = parseFloat(item.quantity || 0)

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: '#fff', width: '100%', maxWidth: 440 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid #E5E7EB' }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>Update Stock</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888' }}><X size={20} /></button>
        </div>
        <div style={{ padding: 24 }}>
          <div style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', padding: '14px 16px', marginBottom: 20 }}>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>{item.Product?.name}</p>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#6B7280' }}>Current stock: <strong style={{ color: '#1C1C1C' }}>{qty} {item.unit}</strong></p>
          </div>

          {error && <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', color: '#991b1b', padding: '10px 14px', marginBottom: 16, fontSize: 13, borderRadius: 4 }}>{error}</div>}

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#6B7280', marginBottom: 8 }}>Transaction Type</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                {[{ value: 'add', label: 'Add', icon: ArrowUp, color: '#10b981' },
                  { value: 'reduce', label: 'Reduce', icon: ArrowDown, color: '#ef4444' },
                  { value: 'adjustment', label: 'Set To', icon: Minus, color: '#3b82f6' }].map(({ value, label, icon: Icon, color }) => (
                  <button key={value} type="button" onClick={() => setType(value)}
                    style={{ padding: '10px 8px', border: `2px solid ${type === value ? color : '#E5E7EB'}`, background: type === value ? color + '10' : '#fff', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, borderRadius: 4, transition: 'all 0.15s' }}>
                    <Icon size={16} style={{ color: type === value ? color : '#9CA3AF' }} />
                    <span style={{ fontSize: 11, fontWeight: type === value ? 600 : 400, color: type === value ? color : '#6B7280' }}>{label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#6B7280', marginBottom: 6 }}>
                {type === 'adjustment' ? `New Quantity (${item.unit})` : `Quantity to ${type === 'add' ? 'Add' : 'Remove'} (${item.unit})`}
              </label>
              <input className="input-base" type="number" step="0.01" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} required placeholder="0.00" />
              {type !== 'adjustment' && quantity && (
                <p style={{ fontSize: 11, color: '#6B7280', marginTop: 4 }}>
                  Result: {type === 'add' ? qty + parseFloat(quantity || 0) : Math.max(0, qty - parseFloat(quantity || 0))} {item.unit}
                </p>
              )}
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#6B7280', marginBottom: 6 }}>Notes (optional)</label>
              <textarea className="input-base" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Reason for adjustment…" style={{ resize: 'none' }} />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8, borderTop: '1px solid #E5E7EB' }}>
              <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
              <button type="submit" className="btn-gold" disabled={saving} style={{ justifyContent: 'center', minWidth: 120 }}>
                {saving ? 'Saving…' : 'Update Stock'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function InventoryPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('all')  // 'all' | 'low'
  const [modalItem, setModalItem] = useState(null)

  const load = () => {
    setLoading(true)
    const url = view === 'low' ? '/inventory/low-stock' : '/inventory'
    api.get(url).then((r) => setItems(r.data.data || [])).catch(() => {}).finally(() => setLoading(false))
  }
  useEffect(load, [view])

  const getStockStatus = (item) => {
    const qty = parseFloat(item.quantity || 0)
    const threshold = parseFloat(item.low_stock_threshold || 50)
    if (qty === 0) return { label: 'Out of Stock', color: '#ef4444', bg: '#fee2e2' }
    if (qty <= threshold) return { label: 'Low Stock', color: '#f59e0b', bg: '#fef3c7' }
    return { label: 'In Stock', color: '#10b981', bg: '#d1fae5' }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>Inventory</h1>
          <p style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>{items.length} items</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[{ key: 'all', label: 'All Items' }, { key: 'low', label: 'Low / Out of Stock' }].map(({ key, label }) => (
            <button key={key} onClick={() => setView(key)}
              style={{ padding: '8px 16px', border: '1px solid', cursor: 'pointer', fontSize: 13, borderRadius: 4, transition: 'all 0.15s', background: view === key ? '#C9A84C' : '#fff', color: view === key ? '#fff' : '#374151', borderColor: view === key ? '#C9A84C' : '#E5E7EB' }}>
              {key === 'low' && <AlertTriangle size={13} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }} />}
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background: '#fff', border: '1px solid #E5E7EB', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
              {['Product', 'SKU', 'Category', 'Quantity', 'Threshold', 'Status', 'Actions'].map((h) => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#6B7280', fontWeight: 600 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={7} style={{ padding: 20, background: '#F9FAFB' }}>&nbsp;</td></tr>)
            ) : items.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: '40px 16px', textAlign: 'center', color: '#9CA3AF' }}>
                {view === 'low' ? 'No low stock items. All products are well stocked!' : 'No inventory records found.'}
              </td></tr>
            ) : items.map((item) => {
              const status = getStockStatus(item)
              return (
                <tr key={item.id} style={{ borderBottom: '1px solid #F3F4F6' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#FAFAFA'}
                  onMouseLeave={(e) => e.currentTarget.style.background = '#fff'}
                >
                  <td style={{ padding: '14px 16px', fontWeight: 500, color: '#1C1C1C' }}>{item.Product?.name}</td>
                  <td style={{ padding: '14px 16px', color: '#9CA3AF', fontSize: 12, fontFamily: 'monospace' }}>{item.Product?.sku}</td>
                  <td style={{ padding: '14px 16px', color: '#6B7280' }}>{item.Product?.Category?.name || '—'}</td>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: status.color }}>{parseFloat(item.quantity)} {item.unit}</td>
                  <td style={{ padding: '14px 16px', color: '#6B7280' }}>{parseFloat(item.low_stock_threshold)} {item.unit}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ fontSize: 11, padding: '3px 8px', borderRadius: 2, background: status.bg, color: status.color, fontWeight: 500 }}>{status.label}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <button onClick={() => setModalItem(item)}
                      style={{ padding: '6px 14px', background: '#fff', border: '1px solid #C9A84C', color: '#C9A84C', cursor: 'pointer', borderRadius: 4, fontSize: 12, fontWeight: 500 }}>
                      Update Stock
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {modalItem && <StockModal item={modalItem} onClose={() => setModalItem(null)} onSaved={load} />}
    </div>
  )
}
