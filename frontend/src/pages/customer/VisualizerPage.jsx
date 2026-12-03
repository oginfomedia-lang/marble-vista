import { useState, useEffect, useCallback, useRef, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Link, useSearchParams } from 'react-router-dom'
import { Download, ArrowLeft, RotateCcw, Info, Box, Eye, Calculator, ChevronDown, ChevronUp, Home, ChefHat, Bath, BedDouble, DoorOpen, TrendingUp, Sunset, Mountain, Car } from 'lucide-react'
import { ScreenshotHelper } from '../../three/Room'
import LivingRoom from '../../three/rooms/LivingRoom'
import Kitchen from '../../three/rooms/Kitchen'
import Bathroom from '../../three/rooms/Bathroom'
import Bedroom from '../../three/rooms/Bedroom'
import Porch from '../../three/rooms/Porch'
import Staircase from '../../three/rooms/Staircase'
import Balcony from '../../three/rooms/Balcony'
import Terrace from '../../three/rooms/Terrace'
import Parking from '../../three/rooms/Parking'
import TopDownPreview from '../../components/TopDownPreview'
import { getProducts } from '../../services/productService'

/* ── Room configurations ─────────────────────────────────────────────── */
const ROOM_CONFIGS = {
  /* ── Indoor Spaces ─── */
  living: {
    id: 'living', name: 'Living Room', description: 'Hall / Living Space',
    Icon: Home, category: 'indoor',
    surfaces: [
      { key: 'floor',     label: 'Floor' },
      { key: 'backWall',  label: 'Back Wall' },
      { key: 'leftWall',  label: 'Left Wall' },
      { key: 'rightWall', label: 'Right Wall' },
    ],
    cameraPos: [4, 3.5, 6],
  },
  kitchen: {
    id: 'kitchen', name: 'Kitchen', description: 'Modular Kitchen',
    Icon: ChefHat, category: 'indoor',
    surfaces: [
      { key: 'floor',      label: 'Floor' },
      { key: 'backWall',   label: 'Wall' },
      { key: 'backsplash', label: 'Backsplash' },
      { key: 'leftWall',   label: 'Side Wall' },
      { key: 'counterTop', label: 'Counter Top' },
    ],
    cameraPos: [4, 3.5, 6],
  },
  bathroom: {
    id: 'bathroom', name: 'Bathroom', description: 'Bath & Shower',
    Icon: Bath, category: 'indoor',
    surfaces: [
      { key: 'basinBackWall',   label: 'Back Wall',    group: 'Wash Basin Area' },
      { key: 'basinLeftWall',   label: 'Left Wall',    group: 'Wash Basin Area' },
      { key: 'basinRightWall',  label: 'Right Wall',   group: 'Wash Basin Area' },
      { key: 'basinCountertop', label: 'Countertop',   group: 'Wash Basin Area' },
      { key: 'toiletBackWall',  label: 'Back Wall',    group: 'Toilet Area' },
      { key: 'toiletLeftWall',  label: 'Left Wall',    group: 'Toilet Area' },
      { key: 'toiletRightWall', label: 'Right Wall',   group: 'Toilet Area' },
      { key: 'toiletFloor',     label: 'Floor',        group: 'Toilet Area' },
      { key: 'bathBackWall',    label: 'Back Wall',    group: 'Bathing Area' },
      { key: 'bathLeftWall',    label: 'Left Wall',    group: 'Bathing Area' },
      { key: 'bathRightWall',   label: 'Right Wall',   group: 'Bathing Area' },
      { key: 'bathFloor',       label: 'Floor',        group: 'Bathing Area' },
      { key: 'showerWall',      label: 'Shower Wall',  group: 'Bathing Area' },
    ],
    cameraPos: [0, 6, 11],
  },
  bedroom: {
    id: 'bedroom', name: 'Bedroom', description: 'Master Bedroom',
    Icon: BedDouble, category: 'indoor',
    surfaces: [
      { key: 'floor',    label: 'Floor' },
      { key: 'backWall', label: 'Headboard Wall' },
      { key: 'leftWall', label: 'Side Wall' },
    ],
    cameraPos: [4, 3.5, 6.5],
  },
  /* ── Outdoor & Bungalow Spaces ─── */
  porch: {
    id: 'porch', name: 'Entrance', description: 'Main Entrance Area',
    Icon: DoorOpen, category: 'outdoor',
    surfaces: [
      { key: 'porchFloor',   label: 'Porch Floor' },
      { key: 'steps',        label: 'Steps' },
      { key: 'entranceWall', label: 'Entrance Wall' },
      { key: 'pillar',       label: 'Pillar' },
      { key: 'accentWall',   label: 'Accent Wall' },
    ],
    cameraPos: [2, 3.5, 7],
  },
  staircase: {
    id: 'staircase', name: 'Staircase', description: 'Indoor Staircase',
    Icon: TrendingUp, category: 'outdoor',
    surfaces: [
      { key: 'treads',      label: 'Treads' },
      { key: 'risers',      label: 'Risers' },
      { key: 'landing',     label: 'Landing' },
      { key: 'sideWall',    label: 'Side Wall' },
      { key: 'featureWall', label: 'Feature Wall' },
    ],
    cameraPos: [4, 2.5, 5],
  },
  balcony: {
    id: 'balcony', name: 'Balcony', description: 'Outdoor Balcony',
    Icon: Sunset, category: 'outdoor',
    surfaces: [
      { key: 'floor',     label: 'Floor' },
      { key: 'backWall',  label: 'Back Wall' },
      { key: 'leftWall',  label: 'Left Wall' },
      { key: 'rightWall', label: 'Right Wall' },
    ],
    cameraPos: [3.5, 2.5, 5.5],
  },
  terrace: {
    id: 'terrace', name: 'Terrace', description: 'Rooftop / Terrace',
    Icon: Mountain, category: 'outdoor',
    surfaces: [
      { key: 'mainFloor',    label: 'Main Floor' },
      { key: 'seatingFloor', label: 'Seating Area' },
      { key: 'parapetWall',  label: 'Parapet Wall' },
      { key: 'featureWall',  label: 'Feature Wall' },
    ],
    cameraPos: [6, 6, 9],
  },
  parking: {
    id: 'parking', name: 'Parking', description: 'Garage / Parking Area',
    Icon: Car, category: 'outdoor',
    surfaces: [
      { key: 'parkingFloor', label: 'Parking Floor' },
      { key: 'driveway',     label: 'Driveway' },
      { key: 'sideWall',     label: 'Side Wall' },
      { key: 'pillar',       label: 'Pillar' },
      { key: 'entranceWall', label: 'Entrance Wall' },
    ],
    cameraPos: [5, 4.5, 8],
  },
}

const ROOM_COMPONENTS = {
  living:    LivingRoom,
  kitchen:   Kitchen,
  bathroom:  Bathroom,
  bedroom:   Bedroom,
  porch:     Porch,
  staircase: Staircase,
  balcony:   Balcony,
  terrace:   Terrace,
  parking:   Parking,
}

/* ── Canvas loading fallback ─────────────────────────────────────────── */
function CanvasLoader() {
  return (
    <mesh>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial color="#C9A84C" />
    </mesh>
  )
}

/* ── Surface dropdown ─────────────────────────────────────────────────── */
function SurfaceDropdown({ surfaces, activeSurface, onSelect, appliedForRoom }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const activeLabel = surfaces.find(s => s.key === activeSurface)?.label ?? 'Select Surface'

  // Build groups for grouped rooms (e.g. Bathroom)
  const hasGroups = surfaces.some(s => s.group)
  const groups = []
  if (hasGroups) {
    let lastGroup = null
    surfaces.forEach(s => {
      const g = s.group || ''
      if (g !== lastGroup) { groups.push({ name: g, items: [] }); lastGroup = g }
      groups[groups.length - 1].items.push(s)
    })
  }

  const handleSelect = (key) => { onSelect(key); setOpen(false) }

  // Max dropdown height: enough for all items + group headers
  const listMaxH = hasGroups
    ? groups.reduce((h, g) => h + 22 + g.items.length * 32, 0)
    : surfaces.length * 32
  const clampedH = Math.min(listMaxH, 240)

  const renderItem = ({ key, label }) => {
    const isActive = activeSurface === key
    const hasTexture = !!appliedForRoom[key]
    return (
      <button key={key} onClick={() => handleSelect(key)}
        style={{
          width: '100%', padding: '7px 12px', cursor: 'pointer', fontSize: 11,
          fontWeight: isActive ? 600 : 400, textAlign: 'left', border: 'none', borderRadius: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: isActive ? 'rgba(201,168,76,0.18)' : 'transparent',
          color: isActive ? '#C9A84C' : '#aaa',
        }}
        onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
        onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent' }}>
        <span>{label}</span>
        {hasTexture && <span style={{ width: 5, height: 5, background: '#10b981', borderRadius: '50%', flexShrink: 0 }} />}
      </button>
    )
  }

  return (
    <div ref={ref} style={{ position: 'relative', padding: '8px 10px 10px' }}>
      <p style={{ margin: '0 0 5px', fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', color: '#555' }}>Select Surface</p>

      {/* Trigger */}
      <button onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '8px 10px', background: '#252525', border: '1px solid #3a3a3a',
          borderRadius: 4, cursor: 'pointer',
        }}>
        <span style={{ fontSize: 11, fontWeight: 600, color: '#C9A84C' }}>{activeLabel}</span>
        <ChevronDown size={12} style={{ color: '#666', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.18s ease', flexShrink: 0 }} />
      </button>

      {/* Dropdown list */}
      {open && (
        <div className="hide-scroll" style={{
          position: 'absolute', top: '100%', left: 10, right: 10, zIndex: 50,
          background: '#1e1e1e', border: '1px solid #333', borderRadius: 4,
          overflowY: 'auto', maxHeight: clampedH,
          boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
        }}>
          {hasGroups
            ? groups.map(({ name, items }) => (
                <div key={name}>
                  <p style={{ margin: 0, padding: '7px 12px 3px', fontSize: 8, letterSpacing: 2, textTransform: 'uppercase', color: '#C9A84C', fontWeight: 700, borderTop: '1px solid #2a2a2a' }}>{name}</p>
                  {items.map(renderItem)}
                </div>
              ))
            : surfaces.map(renderItem)
          }
        </div>
      )}
    </div>
  )
}

/* ── Product thumbnail card ──────────────────────────────────────────── */
function ProductCard({ product, applied, onSelect }) {
  const imgUrl = product.ProductImages?.[0]?.image_url || null
  return (
    <button
      onClick={() => onSelect(product)}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 14px',
        background: applied ? 'rgba(201,168,76,0.15)' : 'transparent',
        border: applied ? '1px solid rgba(201,168,76,0.5)' : '1px solid transparent',
        cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s', borderRadius: 4,
      }}
      onMouseEnter={(e) => { if (!applied) e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
      onMouseLeave={(e) => { if (!applied) e.currentTarget.style.background = 'transparent' }}
    >
      <div style={{
        width: 44, height: 44, flexShrink: 0, borderRadius: 4, overflow: 'hidden',
        background: '#2a2a2a', border: applied ? '2px solid #C9A84C' : '2px solid transparent',
      }}>
        {imgUrl
          ? <img src={imgUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg,#c8b89a,#a89070)' }} />
        }
      </div>
      <div style={{ minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 12, fontWeight: applied ? 600 : 400, color: applied ? '#C9A84C' : '#ddd', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {product.name}
        </p>
        <p style={{ margin: '2px 0 0', fontSize: 10, color: '#777', letterSpacing: 0.5 }}>
          {product.material || product.Category?.name || '—'}
        </p>
      </div>
    </button>
  )
}

/* ── Room card (defined outside to avoid remount on re-render) ───────── */
function RoomCard({ room, onSelect }) {
  const RoomIcon = room.Icon
  return (
    <button
      onClick={() => onSelect(room.id)}
      style={{
        background: '#fff',
        border: '1px solid #E8DFD0',
        borderRadius: 16,
        padding: '28px 20px 22px',
        cursor: 'pointer',
        textAlign: 'center',
        transition: 'border-color 0.25s, transform 0.22s, box-shadow 0.25s',
        boxShadow: '0 2px 16px rgba(48,40,32,0.07)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 0,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#B58A3A'
        e.currentTarget.style.transform = 'translateY(-5px)'
        e.currentTarget.style.boxShadow = '0 20px 48px rgba(48,40,32,0.12)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#E8DFD0'
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = '0 2px 16px rgba(48,40,32,0.07)'
      }}
    >
      {/* Icon */}
      <div style={{ width: 56, height: 56, background: 'rgba(181,138,58,0.1)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
        <RoomIcon size={26} style={{ color: '#B58A3A' }} />
      </div>
      {/* Name — Playfair Display serif, bold */}
      <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 17, fontWeight: 700, color: '#302820', margin: '0 0 6px', letterSpacing: 0.2 }}>
        {room.name}
      </h3>
      {/* Description — Poppins sans-serif */}
      <p style={{ fontFamily: "'Poppins', sans-serif", fontSize: 12, fontWeight: 400, color: '#78605B', margin: '0 0 18px', lineHeight: 1.5 }}>
        {room.description}
      </p>
      {/* Surfaces count + Explore */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 'auto' }}>
        <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: 10, fontWeight: 600, color: '#B58A3A', letterSpacing: 1, textTransform: 'uppercase' }}>
          {room.surfaces.length} Surfaces
        </span>
        <span style={{ width: 1, height: 11, background: '#DDD', display: 'inline-block' }} />
        <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: 11, fontWeight: 600, color: '#302820' }}>
          Explore →
        </span>
      </div>
    </button>
  )
}

function SectionDivider({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20, width: '100%', maxWidth: 1000 }}>
      <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', color: '#B58A3A', whiteSpace: 'nowrap' }}>{label}</span>
      <div style={{ flex: 1, height: 1, background: 'rgba(181,138,58,0.2)' }} />
    </div>
  )
}

/* ── Room selection screen ───────────────────────────────────────────── */
function RoomSelectionScreen({ onSelect }) {
  const indoorRooms  = Object.values(ROOM_CONFIGS).filter(r => r.category === 'indoor')
  const outdoorRooms = Object.values(ROOM_CONFIGS).filter(r => r.category === 'outdoor')
  return (
    <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 28px 56px', background: '#F7F3EB' }}>
      {/* Page title */}
      <div style={{ marginBottom: 44, textAlign: 'center' }}>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 38, fontWeight: 600, color: '#302820', letterSpacing: 0.5, margin: '0 0 12px', lineHeight: 1.2 }}>
          3D Room <span style={{ color: '#B58A3A', fontStyle: 'italic' }}>Visualizer</span>
        </h1>
        <p style={{ fontFamily: "'Poppins', sans-serif", fontSize: 15, fontWeight: 400, color: '#78605B', letterSpacing: 0.2, margin: 0 }}>
          Select a space to explore the combinations
        </p>
      </div>

      <SectionDivider label="Indoor Spaces" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 20, width: '100%', maxWidth: 1000, marginBottom: 40 }}>
        {indoorRooms.map(room => <RoomCard key={room.id} room={room} onSelect={onSelect} />)}
      </div>

      <SectionDivider label="Outdoor & Bungalow Spaces" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 20, width: '100%', maxWidth: 1000 }}>
        {outdoorRooms.map(room => <RoomCard key={room.id} room={room} onSelect={onSelect} />)}
      </div>
    </div>
  )
}

/* ── Main page ───────────────────────────────────────────────────────── */
export default function VisualizerPage() {
  const [searchParams] = useSearchParams()
  const [products, setProducts]       = useState([])
  const [loading, setLoading]         = useState(true)
  const [search, setSearch]           = useState('')
  const [activeSurface, setActiveSurface] = useState('floor')
  const [viewMode, setViewMode]       = useState('3d')
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [appliedByRoom, setAppliedByRoom] = useState({})
  const [calcOpen, setCalcOpen]       = useState(true)
  const [roomSize, setRoomSize]       = useState({ length: '', width: '', unit: 'ft', wastage: 10 })

  const screenshotFnRef = useRef(null)
  const canvas2dRef     = useRef(null)

  useEffect(() => {
    const preselectedId = searchParams.get('product')
    if (preselectedId) setSelectedRoom('living')

    getProducts({ limit: 50, active: 'true' })
      .then((d) => {
        const list = d.products || []
        setProducts(list)
        if (preselectedId) {
          const p = list.find((x) => String(x.id) === preselectedId)
          if (p) {
            const url = p.ProductImages?.[0]?.image_url || null
            if (url) setAppliedByRoom((prev) => ({
              ...prev,
              living: { ...(prev.living || {}), floor: { product: p, url } },
            }))
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleSelectRoom = (roomId) => {
    setSelectedRoom(roomId)
    setActiveSurface(ROOM_CONFIGS[roomId].surfaces[0].key)
    setSearch('')
  }

  const handleScreenshotReady = useCallback((fn) => { screenshotFnRef.current = fn }, [])

  const handleDownload = () => {
    if (viewMode === '2d') {
      const canvas = canvas2dRef.current
      if (!canvas) return
      const link = document.createElement('a')
      link.download = 'floor-preview.png'
      link.href = canvas.toDataURL('image/png')
      link.click()
    } else {
      if (screenshotFnRef.current) screenshotFnRef.current()
    }
  }

  const handleSelectProduct = (product) => {
    const url = product.ProductImages?.[0]?.image_url || null
    setAppliedByRoom((prev) => ({
      ...prev,
      [selectedRoom]: { ...(prev[selectedRoom] || {}), [activeSurface]: url ? { product, url } : null },
    }))
  }

  const handleClearSurface = () => {
    setAppliedByRoom((prev) => ({
      ...prev,
      [selectedRoom]: { ...(prev[selectedRoom] || {}), [activeSurface]: null },
    }))
  }

  const handleResetAll = () => {
    setAppliedByRoom((prev) => ({ ...prev, [selectedRoom]: {} }))
  }

  /* ── Room selection screen ─────────────────────────────────────────── */
  if (selectedRoom === null) {
    return (
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#F7F3EB', paddingTop: 72 }}>
        <div style={{ background: '#F7F3EB', borderBottom: '1px solid #E8DFD0', padding: '12px 28px', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
          <Link to="/products" style={{ fontFamily: "'Poppins', sans-serif", fontSize: 13, fontWeight: 500, color: '#78605B', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6 }}>
            <ArrowLeft size={14} /> Back to Products
          </Link>
        </div>
        <RoomSelectionScreen onSelect={handleSelectRoom} />
      </div>
    )
  }

  /* ── Visualizer UI ─────────────────────────────────────────────────── */
  const currentRoom    = ROOM_CONFIGS[selectedRoom]
  const RoomComponent  = ROOM_COMPONENTS[selectedRoom]
  const appliedForRoom = appliedByRoom[selectedRoom] || {}
  const currentApplied = appliedForRoom[activeSurface]
  const currentSurfaces = currentRoom.surfaces

  const filtered = products.filter((p) =>
    !search ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.material || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#1a1612', paddingTop: 72 }}>

      {/* Top bar */}
      <div style={{ background: '#1C1C1C', borderBottom: '1px solid #2a2a2a', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button onClick={() => setSelectedRoom(null)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, padding: 0 }}>
            <ArrowLeft size={14} /> Rooms
          </button>
          <div style={{ width: 1, height: 20, background: '#333' }} />
          <div>
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: 18, color: '#fff', letterSpacing: 1 }}>{currentRoom.name} </span>
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: 18, color: '#C9A84C', letterSpacing: 1 }}>Visualizer</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{ display: 'flex', border: '1px solid #333', borderRadius: 4, overflow: 'hidden' }}>
            {[
              { key: '3d', icon: <Box size={12} />, label: '3D' },
              { key: '2d', icon: <Eye size={12} />, label: '2D' },
            ].map(({ key, icon, label }) => (
              <button key={key} onClick={() => setViewMode(key)}
                style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '7px 14px', border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: 600, background: viewMode === key ? '#C9A84C' : 'rgba(255,255,255,0.03)', color: viewMode === key ? '#fff' : '#888' }}>
                {icon} {label}
              </button>
            ))}
          </div>
          <button onClick={handleResetAll}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid #333', color: '#aaa', cursor: 'pointer', fontSize: 12, borderRadius: 4 }}>
            <RotateCcw size={13} /> Reset All
          </button>
          <button onClick={handleDownload}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', background: '#C9A84C', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600, borderRadius: 4 }}>
            <Download size={13} /> Download Preview
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* Sidebar */}
        <aside style={{ width: 268, background: '#1C1C1C', borderRight: '1px solid #2a2a2a', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>

          {/* Surface selector dropdown */}
          <div style={{ borderBottom: '1px solid #2a2a2a', flexShrink: 0 }}>
            <SurfaceDropdown
              surfaces={currentSurfaces}
              activeSurface={activeSurface}
              onSelect={setActiveSurface}
              appliedForRoom={appliedForRoom}
            />
          </div>

          {/* Search */}
          <div style={{ padding: '10px 10px 6px' }}>
            <input
              placeholder={`Search for ${currentSurfaces.find(s => s.key === activeSurface)?.label.toLowerCase()} tile…`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '100%', padding: '7px 10px', background: '#2a2a2a', border: '1px solid #333', color: '#ddd', fontSize: 12, borderRadius: 4, outline: 'none', boxSizing: 'border-box' }}
            />
          </div>

          {/* Product list */}
          <div className="hide-scroll" style={{ flex: 1, overflowY: 'auto', padding: '2px 6px' }}>
            {/* Clear option */}
            <button onClick={handleClearSurface}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', marginBottom: 2, background: !currentApplied ? 'rgba(201,168,76,0.12)' : 'transparent', border: !currentApplied ? '1px solid rgba(201,168,76,0.4)' : '1px solid transparent', cursor: 'pointer', borderRadius: 4 }}>
              <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg,#c8b89a,#a89070)', borderRadius: 4, border: !currentApplied ? '2px solid #C9A84C' : '2px solid transparent', flexShrink: 0 }} />
              <div>
                <p style={{ margin: 0, fontSize: 12, color: !currentApplied ? '#C9A84C' : '#ddd', fontWeight: !currentApplied ? 600 : 400 }}>None (plain)</p>
                <p style={{ margin: '2px 0 0', fontSize: 10, color: '#666' }}>Remove texture</p>
              </div>
            </button>

            {loading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} style={{ height: 56, background: '#2a2a2a', borderRadius: 4, margin: '2px 0', opacity: 0.5 }} />
                ))
              : filtered.length === 0
                ? <p style={{ color: '#555', fontSize: 12, padding: '20px 14px', textAlign: 'center' }}>No products found</p>
                : filtered.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      applied={currentApplied?.product?.id === p.id}
                      onSelect={handleSelectProduct}
                    />
                  ))
            }

            {/* Tile Calculator — shown when floor tile is applied */}
            {appliedForRoom.floor && (() => {
              const tile = appliedForRoom.floor.product
              const hasDims = tile?.length_cm && tile?.width_cm
              const l = parseFloat(roomSize.length), w = parseFloat(roomSize.width)
              let result = null
              if (hasDims && l > 0 && w > 0) {
                const roomSqFt = roomSize.unit === 'ft' ? l * w : l * w * 10.764
                const tileSqFt = (tile.length_cm / 30.48) * (tile.width_cm / 30.48)
                const base     = Math.ceil(roomSqFt / tileSqFt)
                const withWaste = Math.ceil(base * (1 + roomSize.wastage / 100))
                const cost      = Math.ceil(roomSqFt * (1 + roomSize.wastage / 100) * parseFloat(tile.price_per_sqft || 0))
                result = { roomSqFt: roomSqFt.toFixed(1), base, withWaste, cost }
              }
              return (
                <div style={{ borderTop: '1px solid #2a2a2a' }}>
                  <button onClick={() => setCalcOpen((o) => !o)}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: '#C9A84C' }}>
                      <Calculator size={11} /> Tile Calculator
                    </span>
                    {calcOpen ? <ChevronUp size={12} style={{ color: '#555' }} /> : <ChevronDown size={12} style={{ color: '#555' }} />}
                  </button>
                  {calcOpen && (
                    <div style={{ padding: '0 14px 14px' }}>
                      {!hasDims ? (
                        <p style={{ fontSize: 11, color: '#666', margin: 0 }}>Tile dimensions not set for this product.</p>
                      ) : (
                        <>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 8 }}>
                            <div>
                              <p style={{ fontSize: 9, color: '#666', margin: '0 0 3px', letterSpacing: 1, textTransform: 'uppercase' }}>Length</p>
                              <input type="number" min="0" placeholder="e.g. 15"
                                value={roomSize.length}
                                onChange={(e) => setRoomSize((s) => ({ ...s, length: e.target.value }))}
                                style={{ width: '100%', padding: '6px 8px', background: '#2a2a2a', border: '1px solid #333', color: '#ddd', fontSize: 12, borderRadius: 3, outline: 'none', boxSizing: 'border-box' }} />
                            </div>
                            <div>
                              <p style={{ fontSize: 9, color: '#666', margin: '0 0 3px', letterSpacing: 1, textTransform: 'uppercase' }}>Width</p>
                              <input type="number" min="0" placeholder="e.g. 12"
                                value={roomSize.width}
                                onChange={(e) => setRoomSize((s) => ({ ...s, width: e.target.value }))}
                                style={{ width: '100%', padding: '6px 8px', background: '#2a2a2a', border: '1px solid #333', color: '#ddd', fontSize: 12, borderRadius: 3, outline: 'none', boxSizing: 'border-box' }} />
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
                            <div>
                              <p style={{ fontSize: 9, color: '#666', margin: '0 0 3px', letterSpacing: 1, textTransform: 'uppercase' }}>Unit</p>
                              <select value={roomSize.unit} onChange={(e) => setRoomSize((s) => ({ ...s, unit: e.target.value }))}
                                style={{ width: '100%', padding: '6px 8px', background: '#2a2a2a', border: '1px solid #333', color: '#ddd', fontSize: 12, borderRadius: 3, outline: 'none' }}>
                                <option value="ft">Feet</option>
                                <option value="m">Meters</option>
                              </select>
                            </div>
                            <div>
                              <p style={{ fontSize: 9, color: '#666', margin: '0 0 3px', letterSpacing: 1, textTransform: 'uppercase' }}>Wastage %</p>
                              <input type="number" min="0" max="30" value={roomSize.wastage}
                                onChange={(e) => setRoomSize((s) => ({ ...s, wastage: Math.max(0, Math.min(30, Math.round(parseFloat(e.target.value)) || 0)) }))}
                                style={{ width: '100%', padding: '6px 8px', background: '#2a2a2a', border: '1px solid #333', color: '#ddd', fontSize: 12, borderRadius: 3, outline: 'none', boxSizing: 'border-box' }} />
                            </div>
                          </div>
                          {result ? (
                            <div style={{ background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 4, padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: 11, color: '#888' }}>Room Area</span>
                                <span style={{ fontSize: 11, color: '#ddd' }}>{result.roomSqFt} sq ft</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: 11, color: '#888' }}>Tiles (base)</span>
                                <span style={{ fontSize: 11, color: '#ddd' }}>{result.base} tiles</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(201,168,76,0.2)', paddingTop: 6 }}>
                                <span style={{ fontSize: 11, color: '#C9A84C', fontWeight: 600 }}>With {roomSize.wastage}% wastage</span>
                                <span style={{ fontSize: 11, color: '#C9A84C', fontWeight: 600 }}>{result.withWaste} tiles</span>
                              </div>
                              {tile.price_per_sqft > 0 && (
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <span style={{ fontSize: 11, color: '#888' }}>Est. Cost</span>
                                  <span style={{ fontSize: 11, color: '#10b981', fontWeight: 600 }}>₹{result.cost.toLocaleString('en-IN')}</span>
                                </div>
                              )}
                            </div>
                          ) : (
                            <p style={{ fontSize: 11, color: '#555', margin: 0, textAlign: 'center' }}>Enter room dimensions above</p>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              )
            })()}
          </div>

          {/* Applied summary */}
          <div className="hide-scroll" style={{ borderTop: '1px solid #2a2a2a', padding: '8px 14px', flexShrink: 0, maxHeight: 110, overflowY: 'auto' }}>
            <p style={{ margin: '0 0 5px', fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: '#555' }}>Applied textures</p>
            {currentSurfaces.filter(({ key }) => appliedForRoom[key]).map(({ key, label }) => (
              <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                <span style={{ fontSize: 11, color: '#666' }}>{label}</span>
                <span style={{ fontSize: 11, color: '#C9A84C', maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {appliedForRoom[key]?.product?.name}
                </span>
              </div>
            ))}
            {currentSurfaces.every(({ key }) => !appliedForRoom[key]) && (
              <p style={{ margin: 0, fontSize: 11, color: '#444', fontStyle: 'italic' }}>None applied yet</p>
            )}
          </div>
        </aside>

        {/* Canvas area */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          {viewMode === '3d' ? (
            <>
              <Canvas
                key={selectedRoom}
                shadows
                camera={{ position: currentRoom.cameraPos, fov: 50 }}
                gl={{ preserveDrawingBuffer: true, antialias: true }}
                style={{ background: 'linear-gradient(180deg,#2a2520 0%,#1a1612 100%)' }}
              >
                <Suspense fallback={<CanvasLoader />}>
                  <RoomComponent applied={appliedForRoom} />
                  <ScreenshotHelper onReady={handleScreenshotReady} />
                </Suspense>
              </Canvas>

              <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.6)', borderRadius: 20, padding: '6px 16px', display: 'flex', alignItems: 'center', gap: 8, pointerEvents: 'none' }}>
                <Info size={12} style={{ color: '#888' }} />
                <span style={{ fontSize: 11, color: '#888', letterSpacing: 0.5 }}>
                  Drag to rotate · Scroll to zoom · Select surface → pick tile
                </span>
              </div>

              <div style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(201,168,76,0.9)', borderRadius: 4, padding: '6px 14px', pointerEvents: 'none' }}>
                <span style={{ fontSize: 11, color: '#fff', fontWeight: 600 }}>
                  Applying to: {currentSurfaces.find(s => s.key === activeSurface)?.label}
                </span>
              </div>
            </>
          ) : (
            <div style={{ width: '100%', height: '100%', background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, boxSizing: 'border-box' }}>
              <TopDownPreview
                floorUrl={appliedForRoom.floor?.url || null}
                tileWidthCm={appliedForRoom.floor?.product?.width_cm}
                tileLengthCm={appliedForRoom.floor?.product?.length_cm}
                productName={appliedForRoom.floor?.product?.name}
                finish={appliedForRoom.floor?.product?.finish}
                canvasRef={canvas2dRef}
                style={{ maxWidth: 760, width: '100%', borderRadius: 6, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}
              />
              <div style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.6)', borderRadius: 20, padding: '6px 16px', display: 'flex', alignItems: 'center', gap: 8, pointerEvents: 'none' }}>
                <Info size={12} style={{ color: '#888' }} />
                <span style={{ fontSize: 11, color: '#888', letterSpacing: 0.5 }}>
                  Select a tile on the left · Switch surface tabs · Download to save
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
