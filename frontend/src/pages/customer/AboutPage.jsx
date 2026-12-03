import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Award, Globe, Users, Gem } from 'lucide-react'
import useSettingsStore from '../../store/useSettingsStore'
import { Reveal } from '../../hooks/useReveal'

export default function AboutPage() {
  const { settings, fetchSettings } = useSettingsStore()
  useEffect(() => { fetchSettings() }, [])
  const values = [
    { icon: Gem, title: 'Uncompromising Quality', desc: 'Every slab we stock is hand-selected by our sourcing team. We reject any stone that doesn\'t meet our strict standards for colour, veining and surface quality.' },
    { icon: Globe, title: 'Global Sourcing', desc: 'We partner directly with quarries in Italy, Spain, India, Brazil and Turkey — giving you access to exclusive stones unavailable elsewhere in the region.' },
    { icon: Users, title: 'Expert Team', desc: 'Our in-house design consultants have over 15 years of experience helping architects, interior designers and homeowners choose the perfect stone.' },
    { icon: Award, title: 'Trusted for 15 Years', desc: 'Since 2008, we\'ve supplied premium marble and tiles to over 10,000 residential and commercial projects across India.' },
  ]

  return (
    <div style={{ paddingTop: 112 }}>
      {/* Header */}
      <div style={{ background: '#D6E4F2', padding: '56px 0', borderBottom: '1px solid #C2D6EC' }}>
        <div className="container">
          <p style={{ color: '#C9A84C', fontSize: 11, letterSpacing: 4, textTransform: 'uppercase' }}>Our Story</p>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(28px,4vw,52px)', color: '#1A2B3C', margin: '8px 0 0', fontWeight: 300 }}>
            About Shivshakti Distributers
          </h1>
        </div>
      </div>

      {/* Story */}
      <Reveal><section className="section">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 64, alignItems: 'center' }}>
            <div>
              <p style={{ color: '#C9A84C', fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 12 }}>Founded 2008</p>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(26px,3vw,40px)', margin: '0 0 20px', fontWeight: 400 }}>
                Redefining the Standard for Premium Stone
              </h2>
              <p style={{ fontSize: 14, color: '#6B6560', lineHeight: 1.9, marginBottom: 20 }}>
                Shivshakti Distributers was founded on a simple belief: every home and project deserves surfaces that are genuinely beautiful, not just adequate. We started as a small importer of Italian marble in 2008, and over fifteen years, we have grown into one of India's most trusted premium stone showrooms.
              </p>
              <p style={{ fontSize: 14, color: '#6B6560', lineHeight: 1.9, marginBottom: 32 }}>
                Today our collection spans over 500 products — from rare Carrara and Statuario marble to engineered porcelain tiles that deliver the same visual impact at a fraction of the cost. Whatever your vision, we have the material to match it.
              </p>
              <Link to="/contact" className="btn-gold">Talk to Our Team</Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              {[1, 2, 3, 4].map((n) => {
                const url = settings?.[`about_img_${n}`]
                return (
                  <div key={n} style={{ aspectRatio: '1/1', background: '#f5f0e8', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {url
                      ? <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      : <Gem size={32} style={{ color: '#C9A84C', opacity: 0.3 }} />
                    }
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section></Reveal>

      {/* Stats */}
      <Reveal><section style={{ background: '#C9A84C', padding: '56px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 32, textAlign: 'center' }}>
            {[['500+','Products'], ['15+','Years'], ['10,000+','Projects'], ['50+','Quarry Partners']].map(([num, label]) => (
              <div key={label}>
                <p style={{ fontFamily: 'var(--font-heading)', fontSize: 48, color: '#fff', margin: '0 0 8px', lineHeight: 1 }}>{num}</p>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.8)', letterSpacing: 2, textTransform: 'uppercase', margin: 0 }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section></Reveal>

      {/* Values */}
      <Reveal><section className="section marble-bg">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <p style={{ color: '#C9A84C', fontSize: 11, letterSpacing: 4, textTransform: 'uppercase' }}>What We Stand For</p>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(26px,3vw,40px)', margin: '10px 0 0' }}>Our Values</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 24 }}>
            {values.map(({ icon: Icon, title, desc }) => (
              <div key={title} style={{ background: '#fff', padding: 32, border: '1px solid #EDE7DA' }}>
                <div style={{ width: 48, height: 48, background: '#F5F0E8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                  <Icon size={20} style={{ color: '#C9A84C' }} />
                </div>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 20, margin: '0 0 12px', fontWeight: 400 }}>{title}</h3>
                <p style={{ fontSize: 13, color: '#6B6560', lineHeight: 1.8, margin: 0 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section></Reveal>

      {/* CTA */}
      <Reveal><section style={{ background: '#1A2B3C', padding: '64px 0', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(26px,3vw,40px)', color: '#F5F0E8', margin: '0 0 16px', fontWeight: 400 }}>
            Start Your Project With Us
          </h2>
          <p style={{ color: 'rgba(245,240,232,0.75)', fontSize: 15, marginBottom: 36 }}>Browse our full collection or visit our New Delhi showroom for a personal consultation.</p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/products" className="btn-gold">Browse Collection</Link>
            <Link to="/contact" className="btn-outline" style={{ background: 'transparent', color: '#C5A347', borderColor: '#C5A347' }}>Contact Us</Link>
          </div>
        </div>
      </section></Reveal>
    </div>
  )
}
