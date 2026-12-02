import { useEffect, useRef } from 'react'

/* ── Top-Down 2D Room Preview ────────────────────────────────────────────
   Renders a bird's-eye view of a room with the selected tile tiled across
   the floor using the browser Canvas 2D API (no extra dependencies).
   ─────────────────────────────────────────────────────────────────────── */

const DEFAULT_TILE_CM = 60   // fallback tile size when product has no dimensions

function drawRoom(canvas, floorUrl, tileWidthCm, tileLengthCm) {
  const ctx = canvas.getContext('2d')
  const W = canvas.width
  const H = canvas.height

  // Room is represented as ~600cm × 500cm
  const ROOM_CM_W = 600
  const ROOM_CM_H = 500
  const tileW = Math.max(20, Math.round(((tileWidthCm  || DEFAULT_TILE_CM) / ROOM_CM_W) * W))
  const tileH = Math.max(20, Math.round(((tileLengthCm || DEFAULT_TILE_CM) / ROOM_CM_H) * H))

  const drawFloorAndOverlays = (pattern) => {
    ctx.clearRect(0, 0, W, H)

    // ── Floor fill ─────────────────────────────────────────────────────
    if (pattern) {
      ctx.fillStyle = pattern
    } else {
      ctx.fillStyle = '#d4c4a8'
    }
    ctx.fillRect(0, 0, W, H)

    // ── Grout lines ────────────────────────────────────────────────────
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'
    ctx.lineWidth = 1.5
    for (let x = 0; x <= W; x += tileW) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke()
    }
    for (let y = 0; y <= H; y += tileH) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
    }

    // ── Dark tile-edge shadow (makes tiles look 3-D from above) ────────
    ctx.strokeStyle = 'rgba(0,0,0,0.08)'
    ctx.lineWidth = 1
    for (let x = tileW; x < W; x += tileW) {
      ctx.beginPath(); ctx.moveTo(x + 1, 0); ctx.lineTo(x + 1, H); ctx.stroke()
    }
    for (let y = tileH; y < H; y += tileH) {
      ctx.beginPath(); ctx.moveTo(0, y + 1); ctx.lineTo(W, y + 1); ctx.stroke()
    }

    // ── Wall overlay — thin dark border inside the canvas ──────────────
    ctx.fillStyle = 'rgba(30,20,10,0.08)'
    const wallThick = 18
    // top wall
    ctx.fillRect(0, 0, W, wallThick)
    // bottom wall (narrower — acts as bottom edge)
    ctx.fillRect(0, H - wallThick * 0.6, W, wallThick * 0.6)
    // left wall
    ctx.fillRect(0, 0, wallThick, H)
    // right wall
    ctx.fillRect(W - wallThick, 0, wallThick, H)

    // Door cutout on bottom wall (centered)
    const doorW = 70
    const doorX = (W - doorW) / 2
    ctx.clearRect(doorX, H - 14, doorW, 14)
    // door frame
    ctx.strokeStyle = 'rgba(60,40,20,0.4)'
    ctx.lineWidth = 2
    ctx.strokeRect(doorX, H - 14, doorW, 14)

    // ── Top-down furniture silhouettes ─────────────────────────────────
    // Sofa (top-right area, faces down toward viewer)
    const sofaX = W * 0.52, sofaY = H * 0.08
    const sofaW = W * 0.38, sofaH = H * 0.14
    // Sofa body
    ctx.fillStyle = 'rgba(100,80,60,0.75)'
    roundRect(ctx, sofaX, sofaY, sofaW, sofaH, 8)
    ctx.fill()
    // Sofa back (top strip)
    ctx.fillStyle = 'rgba(80,60,40,0.85)'
    roundRect(ctx, sofaX, sofaY, sofaW, sofaH * 0.28, 8)
    ctx.fill()
    // Armrests
    ctx.fillStyle = 'rgba(80,60,40,0.75)'
    roundRect(ctx, sofaX, sofaY, sofaW * 0.1, sofaH, 4)
    ctx.fill()
    roundRect(ctx, sofaX + sofaW * 0.9, sofaY, sofaW * 0.1, sofaH, 4)
    ctx.fill()

    // Coffee table (center)
    const tableX = W * 0.32, tableY = H * 0.28
    const tableW = W * 0.36, tableH = H * 0.2
    ctx.fillStyle = 'rgba(90,65,40,0.7)'
    roundRect(ctx, tableX, tableY, tableW, tableH, 6)
    ctx.fill()
    ctx.strokeStyle = 'rgba(60,40,20,0.3)'
    ctx.lineWidth = 1
    roundRect(ctx, tableX, tableY, tableW, tableH, 6)
    ctx.stroke()

    // Plant pots — bottom-left corner
    const plants = [
      { x: W * 0.05, y: H * 0.72, r: 22 },
      { x: W * 0.11, y: H * 0.82, r: 16 },
      { x: W * 0.17, y: H * 0.75, r: 13 },
    ]
    plants.forEach(({ x, y, r }) => {
      // Pot
      ctx.fillStyle = 'rgba(140,100,60,0.65)'
      ctx.beginPath(); ctx.arc(x, y + r * 0.5, r * 0.6, 0, Math.PI * 2); ctx.fill()
      // Foliage blob
      ctx.fillStyle = 'rgba(60,110,60,0.65)'
      ctx.beginPath(); ctx.arc(x, y - r * 0.1, r, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = 'rgba(80,140,80,0.4)'
      ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.65, 0, Math.PI * 2); ctx.fill()
    })

    // Small rug under table
    ctx.fillStyle = 'rgba(160,130,100,0.25)'
    roundRect(ctx, tableX - 20, tableY - 20, tableW + 40, tableH + 40, 10)
    ctx.fill()
  }

  if (!floorUrl) {
    drawFloorAndOverlays(null)
    return
  }

  const img = new window.Image()
  img.crossOrigin = 'anonymous'
  img.onload = () => {
    // Scale the image down to tileW × tileH in a temp canvas for the pattern
    const temp = document.createElement('canvas')
    temp.width = tileW
    temp.height = tileH
    temp.getContext('2d').drawImage(img, 0, 0, tileW, tileH)
    const pattern = ctx.createPattern(temp, 'repeat')
    drawFloorAndOverlays(pattern)
  }
  img.onerror = () => drawFloorAndOverlays(null)
  img.src = floorUrl
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

/* ── Exported component ──────────────────────────────────────────────── */
export default function TopDownPreview({
  floorUrl      = null,
  tileWidthCm   = null,
  tileLengthCm  = null,
  productName   = null,
  finish        = null,
  canvasRef: externalRef = null,
  width  = 640,
  height = 500,
  style  = {},
}) {
  const internalRef = useRef(null)
  const canvasEl = externalRef || internalRef

  useEffect(() => {
    const canvas = canvasEl.current
    if (!canvas) return
    canvas.width  = width
    canvas.height = height
    drawRoom(canvas, floorUrl, tileWidthCm, tileLengthCm)
  }, [floorUrl, tileWidthCm, tileLengthCm, width, height])

  const tw = tileWidthCm  || DEFAULT_TILE_CM
  const tl = tileLengthCm || DEFAULT_TILE_CM

  return (
    <div style={{ position: 'relative', ...style }}>
      <canvas ref={canvasEl} style={{ width: '100%', height: 'auto', display: 'block' }} />

      {/* Tile swatch badge — bottom-left, like the reference image */}
      <div style={{
        position: 'absolute', bottom: 16, left: 16,
        background: 'rgba(20,16,10,0.88)', borderRadius: 6, padding: '10px 14px',
        display: 'flex', alignItems: 'center', gap: 12,
        backdropFilter: 'blur(4px)',
        border: '1px solid rgba(201,168,76,0.25)',
        maxWidth: 220,
      }}>
        {/* Swatch thumbnail */}
        <div style={{ width: 48, height: 48, flexShrink: 0, borderRadius: 4, overflow: 'hidden', border: '1px solid rgba(201,168,76,0.4)' }}>
          {floorUrl
            ? <img src={floorUrl} alt="tile swatch" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#c8b89a,#a89070)' }} />
          }
        </div>
        <div>
          {productName && (
            <p style={{ margin: '0 0 2px', fontSize: 11, fontWeight: 600, color: '#fff', letterSpacing: 0.3 }}>{productName}</p>
          )}
          {finish && (
            <p style={{ margin: '0 0 2px', fontSize: 10, color: '#C9A84C', letterSpacing: 0.5 }}>{finish}</p>
          )}
          <p style={{ margin: 0, fontSize: 10, color: '#888' }}>{tw} × {tl} cm</p>
        </div>
      </div>

      {/* Top-left label */}
      <div style={{
        position: 'absolute', top: 12, left: 12,
        background: 'rgba(20,16,10,0.75)', borderRadius: 4, padding: '4px 10px',
        fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: '#C9A84C',
      }}>
        Floor Preview
      </div>
    </div>
  )
}
