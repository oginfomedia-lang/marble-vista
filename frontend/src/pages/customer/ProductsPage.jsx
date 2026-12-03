import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { getProducts } from '../../services/productService'
import { getCategories } from '../../services/categoryService'
import ProductCard from '../../components/ProductCard'

const finishes = ['Polished', 'Matt', 'Honed', 'Brushed', 'Sandblasted', 'Leathered']

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Size filter — URL params drive the API call
  const filterWidth  = searchParams.get('width')  || ''
  const filterHeight = searchParams.get('height') || ''
  const filterUnit   = searchParams.get('unit')   || 'cm'

  // Uncontrolled refs so typing doesn't re-render the parent (avoids cursor jump)
  const widthRef  = useRef(null)
  const heightRef = useRef(null)
  const [sizeError, setSizeError] = useState('')
  const [sizeKey, setSizeKey] = useState(0)       // increment to remount inputs on Clear
  const [sizeUnit, setSizeUnit] = useState(filterUnit) // controlled unit dropdown

  // Sync unit dropdown when URL changes (browser back/forward)
  useEffect(() => { setSizeUnit(filterUnit) }, [filterUnit])

  // When clearAll wipes the URL, also reset the size inputs
  const prevFilterWidth = useRef(filterWidth)
  useEffect(() => {
    if (prevFilterWidth.current !== filterWidth && !filterWidth) {
      setSizeKey((k) => k + 1)
      setSizeError('')
      setSizeUnit('cm')
    }
    prevFilterWidth.current = filterWidth
  }, [filterWidth])

  const page     = parseInt(searchParams.get('page') || '1')
  const search   = searchParams.get('search') || ''
  const category = searchParams.get('category') || ''
  const finish   = searchParams.get('finish') || ''
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const sort     = searchParams.get('sort') || 'created_at'
  const dir      = searchParams.get('dir') || 'desc'

  const setParam = (key, value) => {
    const p = new URLSearchParams(searchParams)
    if (value) p.set(key, value); else p.delete(key)
    p.delete('page')
    setSearchParams(p)
  }

  const applySize = () => {
    const wVal = widthRef.current?.value?.trim() || ''
    const hVal = heightRef.current?.value?.trim() || ''
    if (!wVal && !hVal) { setSizeError('Enter both width and height.'); return }
    if (!wVal) { setSizeError('Enter width.'); return }
    if (!hVal) { setSizeError('Enter height.'); return }
    const w = parseFloat(wVal)
    const h = parseFloat(hVal)
    if (isNaN(w) || w <= 0) { setSizeError('Width must be a positive number.'); return }
    if (isNaN(h) || h <= 0) { setSizeError('Height must be a positive number.'); return }
    setSizeError('')
    const p = new URLSearchParams(searchParams)
    p.set('width', w)
    p.set('height', h)
    p.set('unit', sizeUnit)
    p.delete('page')
    setSearchParams(p)
  }

  const clearSize = () => {
    setSizeError('')
    setSizeKey((k) => k + 1)
    setSizeUnit('cm')
    const p = new URLSearchParams(searchParams)
    p.delete('width')
    p.delete('height')
    p.delete('unit')
    p.delete('page')
    setSearchParams(p)
  }

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = { page, limit: 12, sort, dir }
    if (search)        params.search   = search
    if (category)      params.category = category
    if (finish)        params.finish   = finish
    if (minPrice)      params.minPrice = minPrice
    if (maxPrice)      params.maxPrice = maxPrice
    if (filterWidth && filterHeight) {
      params.width  = filterWidth
      params.height = filterHeight
      params.unit   = filterUnit
    }

    getProducts(params)
      .then((d) => { setProducts(d.products || []); setPagination(d.pagination) })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [page, search, category, finish, minPrice, maxPrice, filterWidth, filterHeight, filterUnit, sort, dir])

  const clearAll = () => setSearchParams({})

  const hasFilters = search || category || finish || minPrice || maxPrice || filterWidth || filterHeight

  /* Sidebar — sticky:true used for desktop; mobile overlay has its own scroll container */
  const Sidebar = ({ sticky } = {}) => (
    <aside
      className={sticky ? 'filter-sidebar' : undefined}
      style={{
        width: 240,
        flexShrink: 0,
        ...(sticky && {
          position: 'sticky',
          top: 112,
          maxHeight: 'calc(100vh - 112px)',
          overflowY: 'auto',
          overflowX: 'hidden',
        }),
      }}
    >
      <div style={{ background: '#fff', border: '1px solid #EDE7DA', padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <span style={{ fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', fontWeight: 500 }}>Filters</span>
          {hasFilters && (
            <button onClick={clearAll} style={{ fontSize: 11, color: '#C9A84C', background: 'none', border: 'none', cursor: 'pointer' }}>
              Clear All
            </button>
          )}
        </div>

        {/* Category */}
        <div style={{ marginBottom: 28 }}>
          <p style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#888', marginBottom: 12 }}>Category</p>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, cursor: 'pointer', fontSize: 13 }}>
            <input type="radio" name="cat" checked={!category} onChange={() => setParam('category', '')} /> All
          </label>
          {categories.map((c) => (
            <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, cursor: 'pointer', fontSize: 13 }}>
              <input type="radio" name="cat" checked={category === String(c.id)} onChange={() => setParam('category', c.id)} />
              {c.name}
            </label>
          ))}
        </div>

        {/* Price */}
        <div style={{ marginBottom: 28 }}>
          <p style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#888', marginBottom: 12 }}>Price / sqft (₹)</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="input-base" placeholder="Min" value={minPrice} onChange={(e) => setParam('minPrice', e.target.value)} style={{ width: '50%' }} />
            <input className="input-base" placeholder="Max" value={maxPrice} onChange={(e) => setParam('maxPrice', e.target.value)} style={{ width: '50%' }} />
          </div>
        </div>

        {/* Finish */}
        <div style={{ marginBottom: 28 }}>
          <p style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#888', marginBottom: 12 }}>Finish</p>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, cursor: 'pointer', fontSize: 13 }}>
            <input type="radio" name="fin" checked={!finish} onChange={() => setParam('finish', '')} /> All
          </label>
          {finishes.map((f) => (
            <label key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, cursor: 'pointer', fontSize: 13 }}>
              <input type="radio" name="fin" checked={finish === f} onChange={() => setParam('finish', f)} /> {f}
            </label>
          ))}
        </div>

        {/* Size — custom width × height inputs with unit */}
        <div>
          <p style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: '#888', marginBottom: 10 }}>Size</p>

          {/* Applied size badge */}
          {filterWidth && filterHeight && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, padding: '5px 10px', background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.4)', borderRadius: 3 }}>
              <span style={{ fontSize: 12, color: '#C9A84C', fontWeight: 600 }}>{filterWidth} × {filterHeight} {filterUnit}</span>
              <button onClick={clearSize} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#C9A84C', lineHeight: 1, padding: 0, fontSize: 14 }}>×</button>
            </div>
          )}

          {/* W × H inputs + unit dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
            <input
              key={`w-${sizeKey}`}
              ref={widthRef}
              type="number"
              min="0.01"
              step="any"
              placeholder="W"
              defaultValue={filterWidth}
              className="input-base"
              style={{ flex: 1, padding: '7px 6px', textAlign: 'center', minWidth: 0 }}
            />
            <span style={{ color: '#aaa', fontSize: 13, flexShrink: 0 }}>×</span>
            <input
              key={`h-${sizeKey}`}
              ref={heightRef}
              type="number"
              min="0.01"
              step="any"
              placeholder="H"
              defaultValue={filterHeight}
              className="input-base"
              style={{ flex: 1, padding: '7px 6px', textAlign: 'center', minWidth: 0 }}
            />
            <select
              value={sizeUnit}
              onChange={(e) => setSizeUnit(e.target.value)}
              className="input-base"
              style={{ width: 54, padding: '7px 4px', flexShrink: 0, fontSize: 12 }}
            >
              <option value="cm">cm</option>
              <option value="mm">mm</option>
              <option value="ft">ft</option>
              <option value="in">in</option>
            </select>
          </div>

          {sizeError && (
            <p style={{ fontSize: 11, color: '#dc2626', margin: '0 0 6px' }}>{sizeError}</p>
          )}

          <div style={{ display: 'flex', gap: 6 }}>
            <button
              onClick={applySize}
              style={{ flex: 1, padding: '8px 0', background: '#C9A84C', border: 'none', color: '#fff', fontSize: 11, fontWeight: 600, letterSpacing: 0.5, cursor: 'pointer' }}
            >
              Apply Size
            </button>
            {(filterWidth || filterHeight) && (
              <button
                onClick={clearSize}
                style={{ flex: 1, padding: '8px 0', background: 'none', border: '1px solid #EDE7DA', color: '#888', fontSize: 11, letterSpacing: 0.5, cursor: 'pointer' }}
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  )

  return (
    <div style={{ paddingTop: 112, paddingBottom: 80 }}>
      {/* Page header */}
      <div style={{ background: '#D6E4F2', padding: '48px 0', marginBottom: 40, borderBottom: '1px solid #C2D6EC' }}>
        <div className="container">
          <p style={{ color: '#C9A84C', fontSize: 11, letterSpacing: 4, textTransform: 'uppercase' }}>Our Collection</p>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(28px,4vw,48px)', color: '#1A2B3C', margin: '8px 0 0', fontWeight: 300 }}>
            Marble & Tiles
          </h1>
        </div>
      </div>

      <div className="container">
        {/* Toolbar */}
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 32, flexWrap: 'wrap' }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 400 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#888' }} />
            <input
              className="input-base"
              placeholder="Search products, SKU…"
              style={{ paddingLeft: 36 }}
              value={search}
              onChange={(e) => setParam('search', e.target.value)}
            />
          </div>

          {/* Sort */}
          <select
            className="input-base"
            style={{ width: 'auto' }}
            value={`${sort}:${dir}`}
            onChange={(e) => { const [s, d] = e.target.value.split(':'); setParam('sort', s); setParam('dir', d) }}
          >
            <option value="created_at:desc">Newest First</option>
            <option value="created_at:asc">Oldest First</option>
            <option value="price_per_sqft:asc">Price: Low to High</option>
            <option value="price_per_sqft:desc">Price: High to Low</option>
            <option value="name:asc">Name A–Z</option>
          </select>

          {/* Mobile filter toggle */}
          <button
            className="btn-outline md:hidden"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <SlidersHorizontal size={14} /> Filters
          </button>

          <span style={{ marginLeft: 'auto', fontSize: 13, color: '#888' }}>
            {pagination ? `${pagination.total} products` : ''}
          </span>
        </div>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(0,0,0,0.4)' }} onClick={() => setSidebarOpen(false)}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 280, background: '#fff', overflowY: 'auto', padding: 24 }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
                <span style={{ fontWeight: 500 }}>Filters</span>
                <button onClick={() => setSidebarOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
              </div>
              {Sidebar()}
            </div>
          </div>
        )}

        {/* Layout */}
        <div style={{ display: 'flex', gap: 32, alignItems: 'flex-start' }}>
          {/* Desktop sidebar */}
          <div className="hidden md:block" style={{ flexShrink: 0 }}>
            {Sidebar({ sticky: true })}
          </div>

          {/* Grid */}
          <div style={{ flex: 1 }}>
            {loading ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 24 }}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} style={{ background: '#fff', border: '1px solid #EDE7DA', overflow: 'hidden' }}>
                    <div className="skeleton-shimmer" style={{ height: 220 }} />
                    <div style={{ padding: '16px 20px' }}>
                      <div className="skeleton-shimmer" style={{ height: 10, width: '50%', marginBottom: 10 }} />
                      <div className="skeleton-shimmer" style={{ height: 16, width: '75%', marginBottom: 12 }} />
                      <div className="skeleton-shimmer" style={{ height: 10, width: '35%', marginBottom: 20 }} />
                      <div style={{ display: 'flex', gap: 6 }}>
                        <div className="skeleton-shimmer" style={{ flex: 1, height: 32 }} />
                        <div className="skeleton-shimmer" style={{ flex: 1, height: 32 }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '80px 0', color: '#888' }}>
                <Search size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
                <p style={{ fontSize: 16 }}>No products found.</p>
                {hasFilters && <button onClick={clearAll} className="btn-outline" style={{ marginTop: 20 }}>Clear Filters</button>}
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 24 }}>
                  {products.map((p) => <ProductCard key={p.id} product={p} />)}
                </div>

                {/* Pagination */}
                {pagination && pagination.pages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 48, alignItems: 'center' }}>
                    <button
                      onClick={() => { const p = new URLSearchParams(searchParams); p.set('page', page - 1); setSearchParams(p) }}
                      disabled={page === 1}
                      style={{ background: 'none', border: '1px solid #EDE7DA', padding: '8px 12px', cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1 }}
                    >
                      <ChevronLeft size={16} />
                    </button>
                    {Array.from({ length: pagination.pages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => { const p = new URLSearchParams(searchParams); p.set('page', i + 1); setSearchParams(p) }}
                        style={{ padding: '8px 14px', border: '1px solid', fontSize: 13, cursor: 'pointer', background: page === i + 1 ? '#C9A84C' : '#fff', color: page === i + 1 ? '#fff' : '#1C1C1C', borderColor: page === i + 1 ? '#C9A84C' : '#EDE7DA' }}
                      >
                        {i + 1}
                      </button>
                    ))}
                    <button
                      onClick={() => { const p = new URLSearchParams(searchParams); p.set('page', page + 1); setSearchParams(p) }}
                      disabled={page === pagination.pages}
                      style={{ background: 'none', border: '1px solid #EDE7DA', padding: '8px 12px', cursor: page === pagination.pages ? 'not-allowed' : 'pointer', opacity: page === pagination.pages ? 0.4 : 1 }}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
