import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Download, Upload, CheckCircle, XCircle, FileSpreadsheet } from 'lucide-react'
import * as XLSX from 'xlsx'
import api from '../../services/api'

const UNIT_ALIASES = {
  sqft: 'sqft', sft: 'sqft', 'sq.ft': 'sqft', 'sq ft': 'sqft',
  box: 'box', boxes: 'box', bx: 'box',
  slab: 'slab', slabs: 'slab',
  piece: 'piece', pieces: 'piece', pcs: 'piece', pc: 'piece', nos: 'piece', no: 'piece',
}

const VALID_UNITS = ['sqft', 'box', 'slab', 'piece']

function parseTallyStockPreview(formattedRows, rawRows, categories) {
  const limit = Math.min(formattedRows.length, 25)
  let partRowIdx = -1
  let partColIdx = -1
  for (let r = 0; r < limit; r++) {
    const row = formattedRows[r] || []
    for (let c = 0; c < row.length; c++) {
      if (String(row[c] ?? '').trim().toLowerCase() === 'particulars') {
        partRowIdx = r
        partColIdx = c
        break
      }
    }
    if (partRowIdx !== -1) break
  }
  if (partRowIdx === -1) return null

  let qtyRowIdx = -1
  let qtyColIdx = -1
  const searchEnd = Math.min(formattedRows.length, partRowIdx + 5)
  for (let r = partRowIdx; r < searchEnd; r++) {
    const row = formattedRows[r] || []
    for (let c = 0; c < row.length; c++) {
      const val = String(row[c] ?? '').trim().toLowerCase()
      if (val === 'quantity' || val === 'qty' || val === 'closing balance') {
        qtyRowIdx = r
        qtyColIdx = c
        if (val === 'quantity' || val === 'qty') break
      }
    }
    if (qtyRowIdx !== -1 && String((formattedRows[qtyRowIdx] || [])[qtyColIdx] ?? '').trim().toLowerCase() !== 'closing balance') {
      break
    }
  }
  if (qtyColIdx === -1) qtyColIdx = partColIdx + 1
  const dataStartIdx = Math.max(partRowIdx, qtyRowIdx) + 1

  const headerText = formattedRows
    .slice(0, partRowIdx)
    .flat()
    .map((c) => String(c ?? '').trim())
    .filter(Boolean)
    .join(' ')

  const inferMaterial = (txt) => {
    const u = String(txt || '').toUpperCase()
    if (u.includes('CERAMIC')) return 'Ceramic Tiles'
    if (u.includes('VITRIFIED')) return 'Vitrified Tiles'
    if (u.includes('PORCELAIN')) return 'Porcelain Tiles'
    if (u.includes('MARBLE')) return 'Marble'
    if (u.includes('GRANITE')) return 'Granite'
    if (u.includes('SANDSTONE')) return 'Sandstone'
    if (u.includes('LIMESTONE')) return 'Limestone'
    if (u.includes('STONE')) return 'Natural Stone'
    return ''
  }

  const extractDims = (txt) => {
    const m = String(txt || '').match(/\b(\d+(?:\.\d+)?)\s*[xX×]\s*(\d+(?:\.\d+)?)\b/)
    if (!m) return { length_cm: '', width_cm: '' }
    const toCm = (v) => (v >= 100 ? +(v / 10).toFixed(2) : +(v * 2.54).toFixed(2))
    return { length_cm: toCm(parseFloat(m[1])), width_cm: toCm(parseFloat(m[2])) }
  }

  const groupMaterial = inferMaterial(headerText)
  const groupDims = extractDims(headerText)

  const parsedRows = []
  for (let i = dataStartIdx; i < formattedRows.length; i++) {
    const fRow = formattedRows[i] || []
    const rRow = rawRows[i] || []
    const name = String(fRow[partColIdx] ?? rRow[partColIdx] ?? '').trim()
    const qtyStr = String(fRow[qtyColIdx] ?? rRow[qtyColIdx] ?? '').trim()
    if (!name || /^(grand\s+)?total$/i.test(name)) continue

    const m = qtyStr.match(/^(-?[\d,]+(?:\.\d+)?)\s*([a-zA-Z.\s]*)$/)
    const stock = m ? (parseFloat(m[1].replace(/,/g, '')) || 0) : (parseFloat(qtyStr) || 0)
    const unitNorm = m ? (UNIT_ALIASES[m[2].trim().toLowerCase()] || m[2].trim().toLowerCase()) : ''
    const unit = VALID_UNITS.includes(unitNorm) ? unitNorm : 'box'
    const dims = extractDims(name)
    const length_cm = dims.length_cm || groupDims.length_cm
    const width_cm = dims.width_cm || groupDims.width_cm
    const material = inferMaterial(name) || groupMaterial

    parsedRows.push([name, stock, unit, length_cm, width_cm, material || '—'])
  }

  // Try matching an existing category from the Tally group header
  let matchedCatId = ''
  const lowerHeader = headerText.toLowerCase()
  const sortedCats = [...categories].sort((a, b) => b.name.length - a.name.length)
  for (const cat of sortedCats) {
    const cl = cat.name.toLowerCase()
    const base = cl.replace(/\s+tiles?$/, '').trim()
    if (lowerHeader.includes(cl) || (base.length >= 4 && lowerHeader.includes(base))) {
      matchedCatId = String(cat.id)
      break
    }
  }

  return {
    isTally: true,
    matchedCatId,
    headers: ['name', 'initial_stock', 'unit', 'length_cm', 'width_cm', 'material'],
    rows: parsedRows.slice(0, 5),
    total: parsedRows.length,
  }
}

export default function ProductImportPage() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [file, setFile]                         = useState(null)
  const [preview, setPreview]                   = useState(null) // { headers, rows, total, isTally? }
  const [categories, setCategories]             = useState([])
  const [defaultCategoryId, setDefaultCategoryId] = useState('')
  const [stockMode, setStockMode]               = useState('add') // 'add' | 'set'
  const [stockNotes, setStockNotes]             = useState('')
  const [importing, setImporting]               = useState(false)
  const [result, setResult]                     = useState(null)  // { success, created, updated, failed }
  const [dragOver, setDragOver]                 = useState(false)

  useEffect(() => {
    api.get('/categories')
      .then((r) => setCategories(r.data.data || []))
      .catch(() => {})
  }, [])

  // --- Template download ---
  const downloadTemplate = async () => {
    try {
      const res = await api.get('/products/import-template', { responseType: 'blob' })
      const url = URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = 'products_import_template.xlsx'
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      alert('Could not download template. Make sure you are logged in.')
    }
  }

  // --- File parsing (client-side preview) ---
  const parseFile = (f) => {
    setFile(f)
    setResult(null)
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'array' })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' })
        const formattedRows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false })
        if (rows.length < 2) { setPreview({ headers: [], rows: [], total: 0 }); return }

        const headers = rows[0].map((h) => String(h).trim())
        const normalized = headers.map((h) => h.toLowerCase().replace(/\s+/g, '_'))
        if (normalized.includes('name')) {
          const dataRows = rows.slice(1).filter((r) => r.some((c) => c !== ''))
          setPreview({ headers, rows: dataRows.slice(0, 5), total: dataRows.length, isTally: false, hasCategoryCol: normalized.includes('category_name') })
          return
        }

        const tallyPreview = parseTallyStockPreview(formattedRows, rows, categories)
        if (tallyPreview) {
          if (tallyPreview.matchedCatId) setDefaultCategoryId(tallyPreview.matchedCatId)
          setPreview(tallyPreview)
          return
        }

        const dataRows = rows.slice(1).filter((r) => r.some((c) => c !== ''))
        setPreview({ headers, rows: dataRows.slice(0, 5), total: dataRows.length, isTally: false, hasCategoryCol: false })
      } catch {
        setPreview(null)
        alert('Could not read file. Make sure it is a valid .xlsx or .csv file.')
      }
    }
    reader.readAsArrayBuffer(f)
  }

  const handleFileInput = (e) => {
    if (e.target.files[0]) parseFile(e.target.files[0])
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) parseFile(f)
  }

  // --- Import submit ---
  const handleImport = async () => {
    if (!file) return
    setImporting(true)
    setResult(null)
    try {
      const fd = new FormData()
      fd.append('importFile', file)
      if (defaultCategoryId) fd.append('default_category_id', defaultCategoryId)
      fd.append('stock_mode', stockMode)
      if (stockNotes.trim()) fd.append('stock_notes', stockNotes.trim())
      const res = await api.post('/products/bulk-import', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setResult(res.data.data)
    } catch (err) {
      alert(err.response?.data?.message || 'Import failed. Please try again.')
    } finally {
      setImporting(false)
    }
  }

  const reset = () => {
    setFile(null)
    setPreview(null)
    setResult(null)
    setDefaultCategoryId('')
    setStockMode('add')
    setStockNotes('')
  }

  return (
    <div style={{ maxWidth: 860 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <button onClick={() => navigate('/admin/products')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', display: 'flex', alignItems: 'center', gap: 4, fontSize: 13 }}>
          <ArrowLeft size={16} /> Back
        </button>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>Import Products</h1>
          <p style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>Upload an Excel or CSV file to add multiple products at once</p>
        </div>
      </div>

      {/* Step 1 — Download template */}
      <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 24, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 6px', color: '#374151' }}>
              Step 1 — Download the template
            </h3>
            <p style={{ fontSize: 13, color: '#6B7280', margin: 0, maxWidth: 520 }}>
              Fill in one product per row (or upload a Tally Stock Group Summary with <strong>Particulars</strong> &amp; <strong>Quantity</strong>). Existing products automatically update stock &amp; unit; new products are created automatically. Required for new products: <strong>name</strong>, <strong>category_name</strong>. Price is optional.
            </p>
          </div>
          <button onClick={downloadTemplate}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', background: '#F9FAFB', border: '1px solid #D1D5DB', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#374151', whiteSpace: 'nowrap' }}>
            <Download size={15} style={{ color: '#C9A84C' }} /> Download Template
          </button>
        </div>

        {/* Column reference */}
        <div style={{ marginTop: 16, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: '#F9FAFB' }}>
                {['Column', 'Required', 'Accepted Values'].map((h) => (
                  <th key={h} style={{ padding: '6px 10px', textAlign: 'left', borderBottom: '1px solid #E5E7EB', color: '#374151', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ['name', 'Yes', 'Any text'],
                ['category_name', 'Yes', 'Any category name (auto-created if it does not exist)'],
                ['price_per_sqft', 'No', 'Number (optional — defaults to 0 / Price on Request)'],
                ['unit', 'No', 'sqft / box / slab / piece (default: sqft)'],
                ['finish', 'No', 'e.g. Polished, Matt, Glossy, Honed… (any value accepted)'],
                ['material', 'No', 'e.g. Marble, Granite, Ceramic, Vitrified… (any value accepted)'],
                ['thickness_mm', 'No', 'Number'],
                ['length_cm', 'No', 'Number'],
                ['width_cm', 'No', 'Number'],
                ['description', 'No', 'Text'],
                ['initial_stock', 'No', 'Number (default: 0)'],
                ['is_active', 'No', '1 = visible, 0 = hidden (default: 1)'],
                ['is_featured', 'No', '1 = featured (default: 0)'],
                ['sku', 'No', 'Leave blank to auto-generate'],
              ].map(([col, req, vals]) => (
                <tr key={col} style={{ borderBottom: '1px solid #F3F4F6' }}>
                  <td style={{ padding: '5px 10px', fontFamily: 'monospace', color: '#374151', fontWeight: req === 'Yes' ? 700 : 400 }}>{col}</td>
                  <td style={{ padding: '5px 10px' }}>
                    <span style={{ color: req === 'Yes' ? '#ef4444' : '#6B7280', fontWeight: 600 }}>{req}</span>
                  </td>
                  <td style={{ padding: '5px 10px', color: '#6B7280' }}>{vals}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Step 2 — Upload */}
      {!result && (
        <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 24, marginBottom: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 16px', color: '#374151' }}>
            Step 2 — Upload your file
          </h3>

          {/* Drop zone */}
          <label
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: 10, border: `2px dashed ${dragOver ? '#C9A84C' : file ? '#10b981' : '#E5E7EB'}`,
              padding: 32, cursor: 'pointer', background: dragOver ? '#FFFBEB' : '#FAFAFA',
              transition: 'border-color 0.2s, background 0.2s', borderRadius: 4,
            }}
            onMouseEnter={(e) => { if (!file) e.currentTarget.style.borderColor = '#C9A84C' }}
            onMouseLeave={(e) => { if (!file) e.currentTarget.style.borderColor = '#E5E7EB' }}
          >
            {file ? (
              <>
                <FileSpreadsheet size={28} style={{ color: '#10b981' }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{file.name}</span>
                <span style={{ fontSize: 11, color: '#6B7280' }}>{preview ? `${preview.total} data row(s) found` : 'Parsing…'}</span>
                <button type="button" onClick={(e) => { e.preventDefault(); reset() }}
                  style={{ fontSize: 11, color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
                  Remove
                </button>
              </>
            ) : (
              <>
                <Upload size={24} style={{ color: '#9CA3AF' }} />
                <span style={{ fontSize: 13, color: '#6B7280' }}>Drag & drop or click to select a file</span>
                <span style={{ fontSize: 11, color: '#9CA3AF' }}>Accepts .xlsx or .csv · Max 5 MB</span>
              </>
            )}
            <input ref={fileInputRef} type="file" accept=".xlsx,.csv" onChange={handleFileInput} style={{ display: 'none' }} />
          </label>

          {/* Preview table */}
          {preview && preview.rows.length > 0 && (
            <div style={{ marginTop: 20 }}>
              {preview.isTally && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, padding: '12px 14px', background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 6, marginBottom: 14 }}>
                  <div style={{ fontSize: 12, color: '#92400E' }}>
                    <strong>Tally Stock Summary detected:</strong> Product names, quantities, units, and tile sizes will be extracted automatically.
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', whiteSpace: 'nowrap' }}>
                      Category:
                    </label>
                    <select
                      className="input-base"
                      value={defaultCategoryId}
                      onChange={(e) => setDefaultCategoryId(e.target.value)}
                      style={{ minWidth: 180, padding: '6px 10px', fontSize: 12 }}
                    >
                      <option value="">Auto-detect from sheet</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
              <p style={{ fontSize: 12, color: '#6B7280', margin: '0 0 8px' }}>
                Preview (first {preview.rows.length} of {preview.total} rows):
              </p>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: '#F9FAFB' }}>
                      {preview.headers.map((h, i) => (
                        <th key={i} style={{ padding: '6px 10px', textAlign: 'left', borderBottom: '1px solid #E5E7EB', color: '#374151', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.rows.map((row, ri) => (
                      <tr key={ri} style={{ borderBottom: '1px solid #F3F4F6' }}>
                        {preview.headers.map((_, ci) => (
                          <td key={ci} style={{ padding: '5px 10px', color: '#374151', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {String(row[ci] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Stock update options & Import button */}
          {file && preview && preview.total > 0 && (
            <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, padding: 14, background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 6 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.6, color: '#374151', marginBottom: 6 }}>
                    If Product Already Exists
                  </label>
                  <select className="input-base" value={stockMode} onChange={(e) => setStockMode(e.target.value)} style={{ fontSize: 12, padding: '7px 10px' }}>
                    <option value="add">Add boxes to existing stock (Company Inward)</option>
                    <option value="set">Replace / set stock to sheet quantity</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.6, color: '#374151', marginBottom: 6 }}>
                    Company / Supplier Note (Optional)
                  </label>
                  <input
                    className="input-base"
                    value={stockNotes}
                    onChange={(e) => setStockNotes(e.target.value)}
                    placeholder="e.g. Received from ABC Ceramics - Bill #104"
                    style={{ fontSize: 12, padding: '7px 10px' }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button onClick={handleImport} disabled={importing} className="btn-gold"
                  style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 160, justifyContent: 'center' }}>
                  {importing ? 'Importing…' : `Import ${preview.total} Product${preview.total !== 1 ? 's' : ''}`}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 3 — Results */}
      {result && (
        <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 24 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 16px', color: '#374151' }}>Import Results</h3>

          {/* Success count */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 6, marginBottom: result.failed?.length ? 16 : 0 }}>
            <CheckCircle size={18} style={{ color: '#16a34a', flexShrink: 0 }} />
            <span style={{ fontSize: 14, color: '#15803d', fontWeight: 600 }}>
              {result.success} product{result.success !== 1 ? 's' : ''} processed successfully
              {typeof result.created === 'number' && typeof result.updated === 'number'
                ? ` (${result.created} created, ${result.updated} stock updated${result.categoriesCreated > 0 ? `, ${result.categoriesCreated} new categor${result.categoriesCreated === 1 ? 'y' : 'ies'} created` : ''})`
                : ''}
            </span>
          </div>

          {/* Failed rows */}
          {result.failed?.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <XCircle size={16} style={{ color: '#dc2626' }} />
                <span style={{ fontSize: 13, color: '#dc2626', fontWeight: 600 }}>
                  {result.failed.length} row{result.failed.length !== 1 ? 's' : ''} failed
                </span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                <thead>
                  <tr style={{ background: '#FEF2F2' }}>
                    <th style={{ padding: '6px 10px', textAlign: 'left', borderBottom: '1px solid #FEE2E2', color: '#374151', width: 60 }}>Row</th>
                    <th style={{ padding: '6px 10px', textAlign: 'left', borderBottom: '1px solid #FEE2E2', color: '#374151' }}>Errors</th>
                  </tr>
                </thead>
                <tbody>
                  {result.failed.map(({ row, errors }, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #FEF2F2' }}>
                      <td style={{ padding: '5px 10px', color: '#374151', fontWeight: 600 }}>Row {row}</td>
                      <td style={{ padding: '5px 10px', color: '#dc2626' }}>{errors.join(' · ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ marginTop: 20, display: 'flex', gap: 12 }}>
            <Link to="/admin/products" className="btn-gold" style={{ display: 'inline-flex', alignItems: 'center' }}>
              Go to Products
            </Link>
            {result.failed?.length > 0 && (
              <button onClick={reset} className="btn-outline"
                style={{ display: 'inline-flex', alignItems: 'center' }}>
                Import Again
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
