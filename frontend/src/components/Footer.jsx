import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin } from 'lucide-react'
import { useEffect } from 'react'
import useSettingsStore from '../store/useSettingsStore'

const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
  </svg>
)
const FacebookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
  </svg>
)

export default function Footer() {
  const { settings, fetchSettings } = useSettingsStore()
  useEffect(() => { fetchSettings() }, [])
  const phone = settings?.phone || ''
  const email = settings?.email || ''
  const address = settings?.address || ''

  return (
    <footer style={{ background: '#1A3C5E', color: '#CBD8E5', paddingTop: 64, paddingBottom: 32 }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 48, paddingBottom: 48, borderBottom: '1px solid #2A5A7E' }}>

          {/* Brand */}
          <div>
            <div style={{ marginBottom: 16 }}>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: 24, color: '#E8F4FA', letterSpacing: 2 }}>
                {(settings?.business_name || 'SHIVSHAKTI DISTRIBUTERS').toUpperCase().split(' ').map((w, i, arr) =>
                  i === arr.length - 1
                    ? <span key={i} style={{ color: '#C9A84C' }}>{i > 0 ? ' ' : ''}{w}</span>
                    : <span key={i}>{i > 0 ? ' ' : ''}{w}</span>
                )}
              </span>
              <p style={{ fontSize: 9, letterSpacing: 3, color: '#C9A84C', textTransform: 'uppercase', marginTop: 4 }}>Premium Showroom</p>
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.8, color: '#8FA8BD', maxWidth: 240 }}>
              Curating the finest marble, granite and tiles for discerning homeowners and architects since 2008.
            </p>
            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              {settings?.instagram && (
                <a href={settings.instagram} target="_blank" rel="noopener noreferrer" style={{ color: '#C9A84C', transition: 'color 0.2s' }}><InstagramIcon /></a>
              )}
              {settings?.facebook && (
                <a href={settings.facebook} target="_blank" rel="noopener noreferrer" style={{ color: '#C9A84C', transition: 'color 0.2s' }}><FacebookIcon /></a>
              )}
              {settings?.whatsapp && (
                <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noopener noreferrer" style={{ color: '#C9A84C', transition: 'color 0.2s' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M11.976 2C6.456 2 2 6.455 2 11.976c0 1.896.52 3.666 1.426 5.189L2 22l4.969-1.398A9.934 9.934 0 0011.976 22C17.496 22 22 17.545 22 12.024 22 6.502 17.496 2 11.976 2zm0 18.153a8.14 8.14 0 01-4.396-1.283l-.315-.187-3.258.917.927-3.167-.206-.326a8.14 8.14 0 01-1.251-4.11c0-4.502 3.65-8.153 8.153-8.153 4.503 0 8.154 3.651 8.154 8.153 0 4.501-3.651 8.156-8.154 8.156z"/></svg>
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ color: '#E8F4FA', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 20, fontFamily: 'var(--font-body)' }}>Quick Links</h4>
            {[
              { to: '/', label: 'Home' },
              { to: '/products', label: 'Products' },
              { to: '/visualizer', label: '3D Visualizer' },
              { to: '/about', label: 'About Us' },
              { to: '/contact', label: 'Contact' },
            ].map((l) => (
              <Link key={l.to} to={l.to} style={{ display: 'block', color: '#8FA8BD', fontSize: 13, textDecoration: 'none', marginBottom: 10, transition: 'color 0.2s' }}
                onMouseEnter={(e) => e.target.style.color = '#C9A84C'}
                onMouseLeave={(e) => e.target.style.color = '#8FA8BD'}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Categories */}
          <div>
            <h4 style={{ color: '#E8F4FA', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 20, fontFamily: 'var(--font-body)' }}>Categories</h4>
            {['Marble', 'Granite', 'Vitrified Tiles', 'Ceramic Tiles', 'Porcelain Tiles', 'Natural Stone'].map((c) => (
              <Link key={c} to={`/products?search=${c}`} style={{ display: 'block', color: '#8FA8BD', fontSize: 13, textDecoration: 'none', marginBottom: 10 }}
                onMouseEnter={(e) => e.target.style.color = '#C9A84C'}
                onMouseLeave={(e) => e.target.style.color = '#8FA8BD'}
              >
                {c}
              </Link>
            ))}
          </div>

          {/* Contact */}
          <div>
            <h4 style={{ color: '#E8F4FA', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 20, fontFamily: 'var(--font-body)' }}>Contact Us</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <a href={`tel:${phone.replace(/\s/g,'')}`} style={{ display: 'flex', gap: 10, color: '#8FA8BD', fontSize: 13, textDecoration: 'none', alignItems: 'flex-start' }}>
                <Phone size={14} style={{ color: '#C9A84C', marginTop: 2, flexShrink: 0 }} /> {phone}
              </a>
              <a href={`mailto:${email}`} style={{ display: 'flex', gap: 10, color: '#8FA8BD', fontSize: 13, textDecoration: 'none', alignItems: 'flex-start' }}>
                <Mail size={14} style={{ color: '#C9A84C', marginTop: 2, flexShrink: 0 }} /> {email}
              </a>
              <div style={{ display: 'flex', gap: 10, color: '#8FA8BD', fontSize: 13, alignItems: 'flex-start' }}>
                <MapPin size={14} style={{ color: '#C9A84C', marginTop: 2, flexShrink: 0 }} />
                <span>{address}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', paddingTop: 24, gap: 12 }}>
          <p style={{ fontSize: 12, color: '#6B8FA8', margin: 0 }}>© {new Date().getFullYear()} {settings?.business_name || 'Shivshakti Distributers'}. All rights reserved.</p>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <p style={{ fontSize: 12, color: '#6B8FA8', margin: 0 }}>Designed for luxury interiors.</p>
            <Link to="/admin/login" style={{ fontSize: 11, color: '#6B8FA8', textDecoration: 'none' }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#C9A84C'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#6B8FA8'}
            >Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
