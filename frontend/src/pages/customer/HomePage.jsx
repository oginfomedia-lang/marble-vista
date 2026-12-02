import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Shield, Award, Truck, Headphones, Box, FlaskConical, Snowflake, Sparkles, ShieldCheck, Wrench, Footprints } from 'lucide-react'
import { getCategories } from '../../services/categoryService'
import { getProducts } from '../../services/productService'
import ProductCard from '../../components/ProductCard'
import { Reveal } from '../../hooks/useReveal'

const HERO_CSS = `
  @keyframes heroBurns {
    0%   { transform: scale(1) translate(0, 0); }
    100% { transform: scale(1.1) translate(-1.5%, -1%); }
  }
  @media (prefers-reduced-motion: reduce) {
    @keyframes heroBurns { 0%, 100% { transform: scale(1); } }
  }
`

/* ─── Hero Carousel ─────────────────────────────────────────────────── */
function HeroCarousel({ images }) {
  const [idx, setIdx] = useState(0)
  const imgRefs = useRef([])

  useEffect(() => {
    if (images.length <= 1) return
    const id = setInterval(() => setIdx((i) => (i + 1) % images.length), 4800)
    return () => clearInterval(id)
  }, [images.length])

  useEffect(() => {
    const el = imgRefs.current[idx]
    if (!el) return
    el.style.animation = 'none'
    el.getBoundingClientRect()
    el.style.animation = 'heroBurns 5.5s ease-in-out forwards'
  }, [idx])

  return (
    <>
      <style>{HERO_CSS}</style>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {images.map((url, i) => (
          <div key={i} style={{
            position: 'absolute', inset: 0,
            opacity: i === idx ? 1 : 0,
            transition: 'opacity 1.4s ease-in-out',
            zIndex: i === idx ? 1 : 0,
          }}>
            <img
              ref={(el) => { imgRefs.current[i] = el }}
              src={url}
              alt=""
              loading={i === 0 ? 'eager' : 'lazy'}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              onError={(e) => { e.currentTarget.parentElement.style.display = 'none' }}
            />
          </div>
        ))}
        {/* left-edge blend into diagonal cut */}
        <div style={{
          position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none',
          background: 'linear-gradient(to right, rgba(26,22,18,0.55) 0%, transparent 35%)',
        }} />
        {/* bottom vignette */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, height: 120, zIndex: 2, pointerEvents: 'none',
          background: 'linear-gradient(to top, rgba(0,0,0,0.35), transparent)',
        }} />
        {/* gold accent line */}
        <div style={{
          position: 'absolute', bottom: 32, right: 32, zIndex: 3,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          {images.map((_, i) => (
            <div key={i} style={{
              width: i === idx ? 24 : 6, height: 2,
              background: i === idx ? '#C9A84C' : 'rgba(201,168,76,0.4)',
              borderRadius: 2,
              transition: 'width 0.4s ease, background 0.4s ease',
            }} />
          ))}
        </div>
      </div>
    </>
  )
}

/* ─── Hero ─────────────────────────────────────────────────────────── */
function Hero({ heroImages }) {
  return (
    <section style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg,#1a1612 0%,#2c2420 40%,#1e1a16 100%)',
      display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden',
    }}>
      {/* marble texture overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at 70% 50%, rgba(201,168,76,0.08) 0%, transparent 60%)',
        pointerEvents: 'none',
      }} />
      {/* decorative right panel */}
      <div style={{
        position: 'absolute', right: 0, top: 0, bottom: 0, width: '45%',
        background: '#1a1612',
        clipPath: 'polygon(12% 0,100% 0,100% 100%,0% 100%)',
        overflow: 'hidden',
      }}>
        {heroImages.length > 0 ? (
          <HeroCarousel images={heroImages} />
        ) : (
          <div style={{
            width: '100%', height: '100%',
            background: 'linear-gradient(135deg,#f5f0e8 0%,#ede7da 50%,#e0d5c4 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <div style={{ textAlign: 'center', paddingLeft: '15%' }}>
              <Box size={80} style={{ color: '#C9A84C', opacity: 0.3 }} />
              <p style={{ color: '#888', fontSize: 13, marginTop: 16 }}>Product images appear here</p>
            </div>
          </div>
        )}
      </div>

      <div className="container" style={{ position: 'relative', zIndex: 2, paddingTop: 120 }}>
        <div style={{ maxWidth: 560 }}>
          <p style={{ color: '#C9A84C', fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 20 }}>
            Premium Marble & Tiles Showroom
          </p>
          <h1 style={{
            fontFamily: 'var(--font-heading)', fontSize: 'clamp(40px,6vw,72px)',
            color: '#fff', fontWeight: 300, lineHeight: 1.1, margin: '0 0 24px',
          }}>
            Luxury Marble<br />
            <span style={{ color: '#C9A84C', fontStyle: 'italic' }}>Redefined</span>
          </h1>
          <p style={{ color: '#aaa', fontSize: 15, lineHeight: 1.8, marginBottom: 40, maxWidth: 440 }}>
            Discover our curated collection of premium marble, granite and tiles sourced from the world's finest quarries. Elevate every surface.
          </p>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <Link to="/products" className="btn-gold">Explore Collection <ArrowRight size={14} /></Link>
            <Link to="/visualizer" className="btn-outline" style={{ color: '#C9A84C', borderColor: '#C9A84C' }}>Try 3D Visualizer</Link>
          </div>
          <div style={{ display: 'flex', gap: 40, marginTop: 56, borderTop: '1px solid #333', paddingTop: 32 }}>
            {[['500+', 'Premium Products'], ['15+', 'Years Experience'], ['10K+', 'Happy Clients']].map(([num, label]) => (
              <div key={label}>
                <p style={{ fontFamily: 'var(--font-heading)', fontSize: 32, color: '#C9A84C', margin: 0, lineHeight: 1 }}>{num}</p>
                <p style={{ fontSize: 11, color: '#777', letterSpacing: 1, textTransform: 'uppercase', marginTop: 4 }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─── Categories ────────────────────────────────────────────────────── */
function Categories({ categories }) {
  return (
    <section className="section" style={{ background: '#FAFAF8' }}>
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={{ color: '#C9A84C', fontSize: 11, letterSpacing: 4, textTransform: 'uppercase' }}>Browse By</p>
          <h2 className="gold-underline" style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(28px,4vw,42px)', margin: '10px auto 0', display: 'inline-block' }}>
            Our Collections
          </h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 16 }}>
          {categories.map((cat) => (
            <Link key={cat.id} to={`/products?category=${cat.id}`} style={{ textDecoration: 'none' }}>
              <div className="img-zoom" style={{
                background: 'linear-gradient(135deg,#f5f0e8,#ede7da)',
                aspectRatio: '1/1', display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', border: '1px solid #EDE7DA',
                transition: 'border-color 0.3s',
                overflow: 'hidden',
              }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = '#C9A84C'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = '#EDE7DA'}
              >
                {cat.image_url
                  ? <img src={cat.image_url} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <Box size={32} style={{ color: '#C9A84C', opacity: 0.5, marginBottom: 8 }} />
                }
              </div>
              <p style={{ textAlign: 'center', marginTop: 10, fontSize: 13, color: '#1C1C1C', letterSpacing: 0.5 }}>{cat.name}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── Featured Products ─────────────────────────────────────────────── */
function FeaturedProducts({ products }) {
  return (
    <section className="section marble-bg">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <p style={{ color: '#C9A84C', fontSize: 11, letterSpacing: 4, textTransform: 'uppercase' }}>Hand-Picked</p>
            <h2 className="gold-underline" style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(28px,4vw,42px)', margin: '10px 0 0' }}>
              Best Sellers
            </h2>
          </div>
          <Link to="/products" className="btn-outline">View All Products <ArrowRight size={14} /></Link>
        </div>
        {products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 0', color: '#888' }}>
            <Box size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
            <p>Products will appear here once added from the admin panel.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: 24 }}>
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </section>
  )
}

/* ─── Tile Features ─────────────────────────────────────────────────── */
function TileFeatures() {
  const features = [
    { icon: FlaskConical, label: 'Chemical\nResistant' },
    { icon: Snowflake,    label: 'Frost\nResistant' },
    { icon: Sparkles,     label: 'Easy To\nClean' },
    { icon: ShieldCheck,  label: 'Scratch\nResistant' },
    { icon: Wrench,       label: 'Easy To\nInstall' },
    { icon: Footprints,   label: 'Slip\nResistant' },
  ]
  return (
    <section className="section" style={{ background: '#F4F4F4' }}>
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(26px,4vw,38px)', fontWeight: 700, color: '#1C1C1C', margin: 0, letterSpacing: 0.5 }}>
            Tiles Features
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', flexWrap: 'wrap', gap: 0 }}>
          {features.map(({ icon: Icon, label }, i) => (
            <div key={label} style={{ display: 'flex', alignItems: 'flex-start' }}>
              {/* Feature block */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 120 }}>
                <div style={{
                  width: 80, height: 80,
                  background: 'linear-gradient(145deg, #3a3a3a, #2a2a2a)',
                  borderRadius: 16,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(201,168,76,0.25)' }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.18)' }}
                >
                  <Icon size={32} style={{ color: '#fff' }} strokeWidth={1.5} />
                </div>
                <p style={{
                  marginTop: 14, fontSize: 13, color: '#333', textAlign: 'center',
                  lineHeight: 1.5, whiteSpace: 'pre-line', fontWeight: 400,
                }}>
                  {label}
                </p>
              </div>

              {/* "+" separator */}
              {i < features.length - 1 && (
                <span style={{
                  fontSize: 22, color: '#B0B0B0', fontWeight: 300,
                  margin: '28px 4px 0',
                  alignSelf: 'flex-start',
                }}>+</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── Why Choose Us ─────────────────────────────────────────────────── */
function WhyUs() {
  const points = [
    { icon: Shield, title: 'Quality Assured', desc: 'Every slab is individually inspected for colour consistency, veining and surface finish.' },
    { icon: Award, title: 'Premium Sourcing', desc: 'Direct partnerships with quarries in Italy, India, Brazil and Turkey.' },
    { icon: Truck, title: 'Pan-India Delivery', desc: 'Safe, insured delivery of your selected marble to any location across India.' },
    { icon: Headphones, title: 'Expert Guidance', desc: 'Our in-house designers help you choose the perfect stone for every space.' },
  ]
  return (
    <section className="section" style={{ background: '#1C1C1C' }}>
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <p style={{ color: '#C9A84C', fontSize: 11, letterSpacing: 4, textTransform: 'uppercase' }}>Why Shivshakti Distributers</p>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(28px,4vw,42px)', color: '#fff', margin: '10px 0 0' }}>
            The Shivshakti Difference
          </h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 32 }}>
          {points.map(({ icon: Icon, title, desc }) => (
            <div key={title} style={{ textAlign: 'center', padding: '32px 24px', border: '1px solid #333', transition: 'border-color 0.3s' }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = '#C9A84C'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = '#333'}
            >
              <div style={{ width: 56, height: 56, background: 'rgba(201,168,76,0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <Icon size={22} style={{ color: '#C9A84C' }} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 20, color: '#fff', margin: '0 0 12px', fontWeight: 400 }}>{title}</h3>
              <p style={{ fontSize: 13, color: '#888', lineHeight: 1.7, margin: 0 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── Visualizer Promo ──────────────────────────────────────────────── */
function VisualizerPromo() {
  return (
    <section className="section" style={{ background: '#F5F0E8' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>
          <div>
            <p style={{ color: '#C9A84C', fontSize: 11, letterSpacing: 4, textTransform: 'uppercase' }}>New Feature</p>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(28px,4vw,46px)', margin: '10px 0 20px', lineHeight: 1.1 }}>
              Visualise Marble<br />in Your Space
            </h2>
            <p style={{ fontSize: 14, color: '#6B6560', lineHeight: 1.8, marginBottom: 32 }}>
              Use our interactive 3D room visualiser to see exactly how any marble or tile from our collection will look in your kitchen, bathroom or living room — before you buy.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 36px', display: 'flex', flexDirection: 'column', gap: 10 }}>
              {['Choose from 4 room templates', 'Apply any product texture live', 'Rotate, zoom and explore', 'Download your preview'].map((f) => (
                <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#444' }}>
                  <span style={{ width: 6, height: 6, background: '#C9A84C', borderRadius: '50%', flexShrink: 0 }} />
                  {f}
                </li>
              ))}
            </ul>
            <Link to="/visualizer" className="btn-gold">Launch Visualizer <ArrowRight size={14} /></Link>
          </div>
          <div style={{ background: 'linear-gradient(135deg,#2c2420,#1a1612)', minHeight: 380, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {/* Animated tile grid mockup */}
            <div style={{ position: 'absolute', inset: 0, opacity: 0.15 }}>
              {Array.from({ length: 24 }).map((_, i) => (
                <div key={i} style={{ position: 'absolute', border: '1px solid #C9A84C', width: 80, height: 80, left: (i % 6) * 82 - 8, top: Math.floor(i / 6) * 82 - 8 }} />
              ))}
            </div>
            {/* Room outline SVG */}
            <svg viewBox="0 0 320 260" width="320" height="260" style={{ position: 'relative', zIndex: 1 }}>
              {/* Floor */}
              <polygon points="40,180 280,180 300,240 20,240" fill="#C9A84C" fillOpacity="0.18" stroke="#C9A84C" strokeWidth="1" strokeOpacity="0.5" />
              {/* Left wall */}
              <polygon points="20,60 40,180 20,240 0,240 0,60" fill="#fff" fillOpacity="0.04" stroke="#C9A84C" strokeWidth="0.5" strokeOpacity="0.3" />
              {/* Back wall */}
              <polygon points="20,60 300,60 280,180 40,180" fill="#fff" fillOpacity="0.06" stroke="#C9A84C" strokeWidth="0.5" strokeOpacity="0.3" />
              {/* Right wall */}
              <polygon points="300,60 320,60 320,240 300,240 280,180" fill="#fff" fillOpacity="0.03" stroke="#C9A84C" strokeWidth="0.5" strokeOpacity="0.3" />
              {/* Tile grid on floor */}
              {[0,1,2,3].map(row => [0,1,2,3,4].map(col => {
                const x1 = 40 + col * 48 + row * 8, y1 = 180 + row * 15
                const x2 = x1 + 48, y2 = y1
                const x3 = x2 + 8, y3 = y1 + 15
                const x4 = x1 + 8, y4 = y3
                return <polygon key={`${row}-${col}`} points={`${x1},${y1} ${x2},${y2} ${x3},${y3} ${x4},${y4}`} fill="#C9A84C" fillOpacity={0.1 + row * 0.04} stroke="#C9A84C" strokeWidth="0.5" strokeOpacity="0.4" />
              }))}
              {/* Cursor/pointer indicator */}
              <circle cx="160" cy="200" r="6" fill="#C9A84C" opacity="0.9" />
              <circle cx="160" cy="200" r="12" fill="none" stroke="#C9A84C" strokeWidth="1.5" opacity="0.5">
                <animate attributeName="r" from="8" to="20" dur="1.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" from="0.6" to="0" dur="1.8s" repeatCount="indefinite" />
              </circle>
            </svg>
            {/* Label */}
            <div style={{ position: 'absolute', bottom: 20, left: 0, right: 0, textAlign: 'center' }}>
              <p style={{ fontSize: 11, color: '#C9A84C', letterSpacing: 3, textTransform: 'uppercase', margin: 0 }}>Interactive 3D Room Preview</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─── CTA Banner ────────────────────────────────────────────────────── */
function CtaBanner() {
  return (
    <section style={{ background: '#C9A84C', padding: '64px 0' }}>
      <div className="container" style={{ textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(26px,4vw,42px)', color: '#fff', margin: '0 0 16px', fontWeight: 400 }}>
          Ready to Transform Your Space?
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 15, marginBottom: 36 }}>
          Visit our showroom or send us an enquiry — our design experts are ready to help.
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/contact" style={{ background: '#fff', color: '#C9A84C' }} className="btn-gold">Get a Free Quote</Link>
          <Link to="/products" className="btn-outline" style={{ borderColor: '#fff', color: '#fff' }}>Browse Products</Link>
        </div>
      </div>
    </section>
  )
}

/* ─── Page ──────────────────────────────────────────────────────────── */
export default function HomePage() {
  const [categories, setCategories] = useState([])
  const [featured, setFeatured] = useState([])
  const [heroImages, setHeroImages] = useState([])

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {})
    getProducts({ featured: 'true', limit: 8 }).then((d) => {
      const products = d.products || []
      setFeatured(products.slice(0, 4))
      const imgs = products
        .map((p) => {
          const primary = p.ProductImages?.find((i) => i.is_primary) || p.ProductImages?.[0]
          return primary?.image_url
        })
        .filter(Boolean)
      if (imgs.length) setHeroImages(imgs)
    }).catch(() => {})
  }, [])

  return (
    <>
      <Hero heroImages={heroImages} />
      <Reveal><Categories categories={categories} /></Reveal>
      <Reveal><FeaturedProducts products={featured} /></Reveal>
      <Reveal><TileFeatures /></Reveal>
      <Reveal><WhyUs /></Reveal>
      <Reveal><VisualizerPromo /></Reveal>
      <Reveal><CtaBanner /></Reveal>
    </>
  )
}
