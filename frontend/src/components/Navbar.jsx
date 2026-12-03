import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X, Phone } from 'lucide-react'
import useSettingsStore from '../store/useSettingsStore'

const links = [
  { to: '/',          label: 'Home' },
  { to: '/products',  label: 'Products' },
  { to: '/visualizer',label: 'Visualizer' },
  { to: '/about',     label: 'About' },
  { to: '/contact',   label: 'Contact' },
]

function NavItem({ to, label, scrolled, isHome }) {
  const [hover, setHover] = useState(false)
  return (
    <NavLink
      to={to}
      end={to === '/'}
      style={({ isActive }) => ({
        textDecoration: 'none',
        fontSize: 12,
        letterSpacing: 1.5,
        textTransform: 'uppercase',
        fontWeight: 500,
        color: isActive || hover ? '#C4624A' : (scrolled || !isHome ? '#1A3C5E' : '#fff'),
        borderBottom: isActive ? '1px solid #C4624A' : 'none',
        paddingBottom: 2,
        transition: 'color 0.2s',
      })}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {label}
    </NavLink>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const { settings, fetchSettings } = useSettingsStore()
  useEffect(() => { fetchSettings() }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setOpen(false) }, [pathname])

  const isHome = pathname === '/'

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled || !isHome ? 'rgba(255,255,255,0.97)' : 'transparent',
        backdropFilter: scrolled ? 'blur(8px)' : 'none',
        borderBottom: scrolled || !isHome ? '1px solid #EDE7DA' : 'none',
        boxShadow: scrolled ? '0 2px 20px rgba(0,0,0,0.06)' : 'none',
      }}
    >
      {/* Top bar */}
      <div style={{ background: '#D6E4F2', padding: '8px 0', borderBottom: '1px solid #C2D6EC' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 24 }}>
          <a href={`tel:${(settings?.phone || '').replace(/\s/g, '')}`} style={{ color: '#1A2B3C', fontSize: 12, letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}>
            <Phone size={12} style={{ color: '#C9A84C' }} /> {settings?.phone || '+91 98765 43210'}
          </a>
          <span style={{ color: '#4A6A85', fontSize: 12 }}>{settings?.hours || 'Mon–Sat 10AM–7PM'}</span>
        </div>
      </div>

      {/* Main nav */}
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 72 }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: 26, fontWeight: 400, color: scrolled || !isHome ? '#1A3C5E' : '#fff', letterSpacing: 2 }}>
            {(settings?.business_name || 'SHIVSHAKTI DISTRIBUTERS').toUpperCase().split(' ').map((w, i, arr) =>
              i === arr.length - 1
                ? <span key={i} style={{ color: '#C9A84C' }}>{i > 0 ? ' ' : ''}{w}</span>
                : <span key={i}>{i > 0 ? ' ' : ''}{w}</span>
            )}
          </span>
          <span style={{ fontSize: 9, letterSpacing: 3, color: '#C9A84C', textTransform: 'uppercase' }}>Premium Showroom</span>
        </Link>

        {/* Desktop links */}
        <nav style={{ display: 'flex', gap: 36 }} className="hidden md:flex">
          {links.map((l) => (
            <NavItem key={l.to} to={l.to} label={l.label} scrolled={scrolled} isHome={isHome} />
          ))}
        </nav>

        {/* CTA */}
        <Link to="/contact" className="btn-gold hidden md:inline-flex" style={{ fontSize: 11, padding: '10px 22px' }}>
          Get a Quote
        </Link>

        {/* Mobile burger */}
        <button
          className="md:hidden"
          onClick={() => setOpen(!open)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: scrolled || !isHome ? '#1A3C5E' : '#fff' }}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      <div style={{ background: '#fff', borderTop: open ? '1px solid #EDE7DA' : 'none', maxHeight: open ? 500 : 0, overflow: 'hidden', transition: 'max-height 0.3s ease' }}>
        <div style={{ padding: '16px 0' }}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              style={({ isActive }) => ({
                display: 'block',
                padding: '12px 24px',
                fontSize: 13,
                letterSpacing: 1.5,
                textTransform: 'uppercase',
                textDecoration: 'none',
                color: isActive ? '#C4624A' : '#1A3C5E',
                fontWeight: isActive ? 500 : 400,
              })}
            >
              {l.label}
            </NavLink>
          ))}
          <div style={{ padding: '16px 24px' }}>
            <Link to="/contact" className="btn-gold" style={{ display: 'block', textAlign: 'center' }}>Get a Quote</Link>
          </div>
        </div>
      </div>
    </header>
  )
}
