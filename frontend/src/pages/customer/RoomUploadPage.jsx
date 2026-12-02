import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Download, RotateCcw, Upload, Info, Camera, CheckCircle } from 'lucide-react'
import { getProducts } from '../../services/productService'

/* ── Perspective transform math ─────────────────────────────────────────
   Affine texture-maps a triangle from UV space → screen space.
   Split quad into 2 triangles so the full quad gets perspective-warped.
   ─────────────────────────────────────────────────────────────────────── */
function drawTexturedTriangle(ctx, img, x0, y0, x1, y1, x2, y2, u0, v0, u1, v1, u2, v2) {
  const denom = u0 * (v2 - v1) - u1 * (v2 - v0) + u2 * (v1 - v0)
  if (Math.abs(denom) < 0.0001) return

  const a =  (x0 * (v2 - v1) - x1 * (v2 - v0) + x2 * (v1 - v0)) / denom
  const b = -(x0 * (u2 - u1) - x1 * (u2 - u0) + x2 * (u1 - u0)) / denom
  const c =  (y0 * (v2 - v1) - y1 * (v2 - v0) + y2 * (v1 - v0)) / denom
  const d = -(y0 * (u2 - u1) - y1 * (u2 - u0) + y2 * (u1 - u0)) / denom
  const e =  x0 - a * u0 - b * v0
  const f =  y0 - c * u0 - d * v0

  ctx.save()
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  ctx.lineTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.closePath()
  ctx.clip()
  ctx.transform(a, c, b, d, e, f)
  ctx.drawImage(img, 0, 0)
  ctx.restore()
}

function buildTiledCanvas(tileImg) {
  const tw = tileImg.naturalWidth  || 256
  const th = tileImg.naturalHeight || 256
  const REPS = 10
  const temp = document.createElement('canvas')
  temp.width  = tw * REPS
  temp.height = th * REPS
  const tc = temp.getContext('2d')
  for (let x = 0; x < REPS; x++) {
    for (let y = 0; y < REPS; y++) {
      tc.drawImage(tileImg, x * tw, y * th, tw, th)
    }
  }
  return temp
}

function applyTileToQuad(ctx, tileImg, pts, opacity) {
  const tiled = buildTiledCanvas(tileImg)
  const TW = tiled.width
  const TH = tiled.height
  const [p0, p1, p2, p3] = pts

  ctx.globalAlpha = opacity
  // Triangle 1: p0, p1, p2
  drawTexturedTriangle(ctx, tiled,
    p0.x, p0.y, p1.x, p1.y, p2.x, p2.y,
    0, 0, TW, 0, TW, TH
  )
  // Triangle 2: p0, p2, p3
  drawTexturedTriangle(ctx, tiled,
    p0.x, p0.y, p2.x, p2.y, p3.x, p3.y,
    0, 0, TW, TH, 0, TH
  )
  ctx.globalAlpha = 1
}

function drawPointOverlay(ctx, points, step) {
  if (points.length === 0) return

  // Dashed polygon connecting the points
  if (points.length >= 2) {
    ctx.save()
    ctx.strokeStyle = '#C9A84C'
    ctx.lineWidth = Math.max(2, ctx.canvas.width / 400)
    ctx.setLineDash([10, 5])
    ctx.beginPath()
    points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y))
    if (points.length === 4) ctx.closePath()
    ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()
  }

  // Numbered dots
  const r = Math.max(14, ctx.canvas.width / 70)
  points.forEach((p, i) => {
    ctx.save()
    ctx.beginPath()
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
    ctx.fillStyle = '#C9A84C'
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = '#fff'
    ctx.font = `bold ${Math.round(r * 0.9)}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(i + 1), p.x, p.y)
    ctx.restore()
  })
}

/* ── Sidebar product card ────────────────────────────────────────────── */
function TileCard({ product, selected, onSelect }) {
  const imgUrl = product.ProductImages?.[0]?.image_url || null
  const isSelected = selected?.id === product.id
  return (
    <button onClick={() => onSelect(product)}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: 10,
        padding: '9px 12px',
        background: isSelected ? 'rgba(201,168,76,0.15)' : 'transparent',
        border: isSelected ? '1px solid rgba(201,168,76,0.5)' : '1px solid transparent',
        cursor: 'pointer', textAlign: 'left', borderRadius: 4,
      }}>
      <div style={{ width: 42, height: 42, flexShrink: 0, borderRadius: 4, overflow: 'hidden', border: isSelected ? '2px solid #C9A84C' : '2px solid transparent', background: '#2a2a2a' }}>
        {imgUrl
          ? <img src={imgUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#c8b89a,#a89070)' }} />
        }
      </div>
      <div style={{ minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 11, fontWeight: isSelected ? 600 : 400, color: isSelected ? '#C9A84C' : '#ddd', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {product.name}
        </p>
        <p style={{ margin: '2px 0 0', fontSize: 10, color: '#666' }}>
          {product.material || product.Category?.name || '—'}
        </p>
      </div>
      {isSelected && <CheckCircle size={14} style={{ color: '#C9A84C', flexShrink: 0, marginLeft: 'auto' }} />}
    </button>
  )
}

/* ── Main page ───────────────────────────────────────────────────────── */
export default function RoomUploadPage() {
  const [searchParams] = useSearchParams()
  const [products, setProducts]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [selected, setSelected]   = useState(null)
  const [photoDataUrl, setPhoto]  = useState(null)
  const [points, setPoints]       = useState([])
  const [opacity, setOpacity]     = useState(0.82)
  const [step, setStep]           = useState('upload') // upload | mark | result
  const [isDragOver, setDragOver] = useState(false)

  const canvasRef   = useRef(null)
  const photoImgRef = useRef(null)
  const tileImgRef  = useRef(null)
  const fileInputRef = useRef(null)

  /* ── Load products ─────────────────────────────────────────────────── */
  useEffect(() => {
    const preId = searchParams.get('product')
    getProducts({ limit: 60, active: 'true' })
      .then((d) => {
        const list = d.products || []
        setProducts(list)
        if (preId) {
          const p = list.find((x) => String(x.id) === preId)
          if (p) setSelected(p)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  /* ── Re-render canvas when anything changes ────────────────────────── */
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current
    const photo  = photoImgRef.current
    if (!canvas || !photo || !photo.complete || !photo.naturalWidth) return

    canvas.width  = photo.naturalWidth
    canvas.height = photo.naturalHeight
    const ctx = canvas.getContext('2d')

    // Draw room photo
    ctx.drawImage(photo, 0, 0)

    // Draw tile overlay if we have 4 points and a tile
    const tile = tileImgRef.current
    if (points.length === 4 && selected && tile && tile.complete && tile.naturalWidth) {
      applyTileToQuad(ctx, tile, points, opacity)
    }

    // Draw point markers on top
    drawPointOverlay(ctx, points, step)
  }, [points, selected, opacity, step, photoDataUrl])

  useEffect(() => {
    if (photoDataUrl) renderCanvas()
  }, [renderCanvas, photoDataUrl])

  /* ── Handle photo file ─────────────────────────────────────────────── */
  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (e) => {
      setPhoto(e.target.result)
      setPoints([])
      setStep('mark')
    }
    reader.readAsDataURL(file)
  }

  /* ── Canvas click → add point ──────────────────────────────────────── */
  const handleCanvasClick = (e) => {
    if (step === 'upload') return
    if (points.length >= 4) return

    const canvas = canvasRef.current
    const rect   = canvas.getBoundingClientRect()
    const scaleX = canvas.width  / rect.width
    const scaleY = canvas.height / rect.height
    const x = (e.clientX - rect.left)  * scaleX
    const y = (e.clientY - rect.top)   * scaleY

    const newPts = [...points, { x, y }]
    setPoints(newPts)
    if (newPts.length === 4) setStep('result')
  }

  const handleReset = () => {
    setPoints([])
    setStep(photoDataUrl ? 'mark' : 'upload')
  }

  const handleChangePhoto = () => {
    setPhoto(null)
    setPoints([])
    setStep('upload')
  }

  const handleDownload = () => {
    if (!canvasRef.current) return
    const link = document.createElement('a')
    link.download = 'room-with-tiles.png'
    link.href = canvasRef.current.toDataURL('image/png')
    link.click()
  }

  const filtered = products.filter((p) =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.material || '').toLowerCase().includes(search.toLowerCase())
  )

  /* ── Step copy ─────────────────────────────────────────────────────── */
  const STEPS = [
    { n: 1, label: 'Upload your room photo', done: step !== 'upload' },
    { n: 2, label: 'Click 4 corners of the floor/wall', done: step === 'result' },
    { n: 3, label: 'Pick a tile from the left panel', done: !!selected },
  ]

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#141210', paddingTop: 72 }}>

      {/* Top bar */}
      <div style={{ background: '#1C1C1C', borderBottom: '1px solid #2a2a2a', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Link to="/products" style={{ color: '#888', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            <ArrowLeft size={14} /> Products
          </Link>
          <div style={{ width: 1, height: 20, background: '#333' }} />
          <div>
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: 18, color: '#fff', letterSpacing: 1 }}>Room Photo </span>
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: 18, color: '#C9A84C', letterSpacing: 1 }}>Visualizer</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleReset}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid #333', color: '#aaa', cursor: 'pointer', fontSize: 12, borderRadius: 4 }}>
            <RotateCcw size={13} /> Reset Points
          </button>
          {photoDataUrl && (
            <button onClick={handleChangePhoto}
              style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid #333', color: '#aaa', cursor: 'pointer', fontSize: 12, borderRadius: 4 }}>
              <Camera size={13} /> Change Photo
            </button>
          )}
          <button onClick={handleDownload} disabled={step !== 'result'}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: step === 'result' ? '#C9A84C' : '#333', border: 'none', color: step === 'result' ? '#fff' : '#666', cursor: step === 'result' ? 'pointer' : 'not-allowed', fontSize: 12, fontWeight: 600, borderRadius: 4 }}>
            <Download size={13} /> Download Result
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* Left sidebar — tile picker */}
        <aside style={{ width: 256, background: '#1C1C1C', borderRight: '1px solid #2a2a2a', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
          <div style={{ padding: '10px 10px 6px' }}>
            <p style={{ margin: '0 0 8px 2px', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: '#555' }}>Select Tile</p>
            <input
              placeholder="Search tiles…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '100%', padding: '7px 10px', background: '#2a2a2a', border: '1px solid #333', color: '#ddd', fontSize: 12, borderRadius: 4, outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: '2px 6px' }}>
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} style={{ height: 54, background: '#2a2a2a', borderRadius: 4, margin: '2px 0', opacity: 0.4 }} />
                ))
              : filtered.length === 0
                ? <p style={{ color: '#555', fontSize: 12, textAlign: 'center', padding: '20px 0' }}>No tiles found</p>
                : filtered.map((p) => (
                    <TileCard key={p.id} product={p} selected={selected} onSelect={setSelected} />
                  ))
            }
          </div>

          {/* Opacity control */}
          <div style={{ borderTop: '1px solid #2a2a2a', padding: '12px 14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: '#555' }}>Overlay Opacity</span>
              <span style={{ fontSize: 11, color: '#C9A84C' }}>{Math.round(opacity * 100)}%</span>
            </div>
            <input type="range" min={20} max={100} value={Math.round(opacity * 100)}
              onChange={(e) => setOpacity(e.target.value / 100)}
              style={{ width: '100%', accentColor: '#C9A84C' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 2 }}>
              <span style={{ fontSize: 9, color: '#444' }}>Transparent</span>
              <span style={{ fontSize: 9, color: '#444' }}>Solid</span>
            </div>
          </div>
        </aside>

        {/* Center — canvas area */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden', background: '#0e0c0a' }}>
          {step === 'upload' ? (
            /* Upload zone */
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32, boxSizing: 'border-box' }}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]) }}>
              <div
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: `2px dashed ${isDragOver ? '#C9A84C' : '#333'}`,
                  borderRadius: 12, padding: '64px 48px', textAlign: 'center', cursor: 'pointer',
                  background: isDragOver ? 'rgba(201,168,76,0.05)' : 'transparent',
                  transition: 'all 0.2s', maxWidth: 500, width: '100%',
                }}>
                <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(201,168,76,0.1)', border: '2px solid rgba(201,168,76,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                  <Upload size={28} style={{ color: '#C9A84C' }} />
                </div>
                <h3 style={{ color: '#fff', fontSize: 20, margin: '0 0 10px', fontFamily: 'var(--font-heading)', fontWeight: 400 }}>
                  Upload Your Room Photo
                </h3>
                <p style={{ color: '#666', fontSize: 13, margin: '0 0 24px', lineHeight: 1.6 }}>
                  Drag & drop or click to upload a photo of your room, bathroom, or any area where you want to try tiles
                </p>
                <div style={{ background: '#C9A84C', color: '#fff', padding: '10px 28px', borderRadius: 4, display: 'inline-block', fontSize: 13, fontWeight: 600 }}>
                  Choose Photo
                </div>
                <p style={{ color: '#444', fontSize: 11, marginTop: 16 }}>JPG, PNG, WEBP — up to 20 MB</p>
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }}
                onChange={(e) => handleFile(e.target.files[0])} />
            </div>
          ) : (
            /* Photo canvas */
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, boxSizing: 'border-box', overflow: 'auto' }}>
              <div style={{ position: 'relative', maxWidth: '100%', maxHeight: '100%' }}>
                <canvas
                  ref={canvasRef}
                  onClick={handleCanvasClick}
                  style={{
                    maxWidth: '100%', maxHeight: 'calc(100vh - 180px)', display: 'block',
                    cursor: points.length < 4 ? 'crosshair' : 'default',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
                    borderRadius: 4,
                  }}
                />
                {/* Hidden img elements for pixel access */}
                <img ref={photoImgRef} src={photoDataUrl} crossOrigin="anonymous"
                  onLoad={renderCanvas}
                  style={{ display: 'none' }} alt="" />
                {selected?.ProductImages?.[0]?.image_url && (
                  <img ref={tileImgRef} src={selected.ProductImages[0].image_url} crossOrigin="anonymous"
                    onLoad={renderCanvas}
                    style={{ display: 'none' }} alt="" />
                )}
              </div>
            </div>
          )}

          {/* Bottom hint */}
          {step === 'mark' && (
            <div style={{
              position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)',
              background: 'rgba(0,0,0,0.75)', borderRadius: 20, padding: '7px 18px',
              display: 'flex', alignItems: 'center', gap: 8, pointerEvents: 'none', whiteSpace: 'nowrap',
            }}>
              <Info size={12} style={{ color: '#C9A84C' }} />
              <span style={{ fontSize: 11, color: '#ccc' }}>
                Click the {['1st', '2nd', '3rd', '4th'][points.length] || '4'} corner of your floor/wall area ({points.length}/4)
              </span>
            </div>
          )}
          {step === 'result' && (
            <div style={{
              position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)',
              background: 'rgba(0,0,0,0.75)', borderRadius: 20, padding: '7px 18px',
              display: 'flex', alignItems: 'center', gap: 8, pointerEvents: 'none', whiteSpace: 'nowrap',
            }}>
              <CheckCircle size={12} style={{ color: '#10b981' }} />
              <span style={{ fontSize: 11, color: '#ccc' }}>
                Tile applied — change tile on the left or reset to re-mark
              </span>
            </div>
          )}
        </div>

        {/* Right panel — step guide */}
        <aside style={{ width: 220, background: '#1C1C1C', borderLeft: '1px solid #2a2a2a', display: 'flex', flexDirection: 'column', padding: 16, flexShrink: 0 }}>
          <p style={{ margin: '0 0 16px', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: '#555' }}>How to use</p>

          {STEPS.map(({ n, label, done }) => (
            <div key={n} style={{ display: 'flex', gap: 10, marginBottom: 20, alignItems: 'flex-start' }}>
              <div style={{
                width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                background: done ? '#10b981' : (n === (step === 'upload' ? 1 : step === 'mark' ? 2 : 3) ? '#C9A84C' : '#2a2a2a'),
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700,
                color: done || n === (step === 'upload' ? 1 : step === 'mark' ? 2 : 3) ? '#fff' : '#555',
              }}>
                {done ? '✓' : n}
              </div>
              <p style={{ margin: 0, fontSize: 12, color: done ? '#888' : '#ccc', lineHeight: 1.5, paddingTop: 3 }}>{label}</p>
            </div>
          ))}

          <div style={{ borderTop: '1px solid #2a2a2a', paddingTop: 16, marginTop: 'auto' }}>
            <p style={{ margin: '0 0 10px', fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: '#555' }}>Tips</p>
            {[
              'Mark corners clockwise: top-left → top-right → bottom-right → bottom-left',
              'Use a photo taken straight on for best results',
              'Lower opacity to see original texture through the tile',
            ].map((tip, i) => (
              <p key={i} style={{ margin: '0 0 10px', fontSize: 11, color: '#555', lineHeight: 1.5 }}>
                <span style={{ color: '#C9A84C' }}>·</span> {tip}
              </p>
            ))}
          </div>

          {selected && (
            <div style={{ borderTop: '1px solid #2a2a2a', paddingTop: 14, marginTop: 8 }}>
              <p style={{ margin: '0 0 8px', fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: '#555' }}>Selected Tile</p>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div style={{ width: 36, height: 36, borderRadius: 4, overflow: 'hidden', border: '1px solid #C9A84C', flexShrink: 0 }}>
                  {selected.ProductImages?.[0]?.image_url
                    ? <img src={selected.ProductImages[0].image_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#c8b89a,#a89070)' }} />
                  }
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 11, color: '#C9A84C', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selected.name}</p>
                  <p style={{ margin: '1px 0 0', fontSize: 10, color: '#666' }}>{selected.finish || selected.material || '—'}</p>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
