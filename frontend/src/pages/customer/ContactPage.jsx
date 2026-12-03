import { useState, useEffect } from 'react'
import { Phone, Mail, MapPin, Clock } from 'lucide-react'
import { submitEnquiry } from '../../services/enquiryService'
import useSettingsStore from '../../store/useSettingsStore'
import { Reveal } from '../../hooks/useReveal'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const { settings, fetchSettings } = useSettingsStore()
  useEffect(() => { fetchSettings() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await submitEnquiry(form)
      setSubmitted(true)
      setForm({ name: '', phone: '', email: '', message: '' })
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const phone = settings?.phone || ''
  const email = settings?.email || ''
  const info = [
    { icon: Phone, label: 'Phone', value: phone, href: `tel:${phone.replace(/\s/g, '')}` },
    { icon: Mail, label: 'Email', value: email, href: `mailto:${email}` },
    { icon: MapPin, label: 'Address', value: settings?.address || '14, Industrial Area, Sector 7, New Delhi – 110045', href: null },
    { icon: Clock, label: 'Hours', value: settings?.hours || 'Mon–Sat: 10AM – 7PM', href: null },
  ]

  return (
    <div style={{ paddingTop: 112 }}>
      {/* Header */}
      <div style={{ background: '#D6E4F2', padding: '56px 0', borderBottom: '1px solid #C2D6EC' }}>
        <div className="container">
          <p style={{ color: '#C9A84C', fontSize: 11, letterSpacing: 4, textTransform: 'uppercase' }}>Get In Touch</p>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(28px,4vw,52px)', color: '#1A2B3C', margin: '8px 0 0', fontWeight: 300 }}>
            Contact Us
          </h1>
        </div>
      </div>

      <Reveal><div className="container section">
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) minmax(0,3fr)', gap: 64 }}>

          {/* Info column */}
          <div>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 28, marginBottom: 12, fontWeight: 400 }}>Visit Our Showroom</h2>
            <p style={{ fontSize: 14, color: '#6B6560', lineHeight: 1.8, marginBottom: 36 }}>
              We'd love to welcome you to our showroom. See and feel the actual marble and tiles before making your decision. Our design experts are available 6 days a week.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {info.map(({ icon: Icon, label, value, href }) => (
                <div key={label} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <div style={{ width: 44, height: 44, background: '#F5F0E8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={18} style={{ color: '#C9A84C' }} />
                  </div>
                  <div>
                    <p style={{ fontSize: 11, color: '#888', letterSpacing: 1, textTransform: 'uppercase', margin: '0 0 4px' }}>{label}</p>
                    {href ? (
                      <a href={href} style={{ fontSize: 14, color: '#C4624A', textDecoration: 'none', fontWeight: 500 }}>{value}</a>
                    ) : (
                      <p style={{ fontSize: 14, color: '#1A2B3C', margin: 0, fontWeight: 500 }}>{value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form column */}
          <div>
            <div style={{ background: '#fff', border: '1px solid #EDE7DA', padding: 40 }}>
              {submitted ? (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                  <div style={{ width: 64, height: 64, background: '#d1fae5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                    <span style={{ fontSize: 28, color: '#065f46' }}>✓</span>
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 28, marginBottom: 12 }}>Thank You!</h3>
                  <p style={{ color: '#6B6560', lineHeight: 1.7 }}>
                    Your enquiry has been received. Our team will contact you within 24 hours.
                  </p>
                  <button className="btn-gold" style={{ marginTop: 28 }} onClick={() => setSubmitted(false)}>Send Another Enquiry</button>
                </div>
              ) : (
                <>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: 26, marginBottom: 28, fontWeight: 400 }}>Send an Enquiry</h3>
                  {error && <p style={{ color: '#991b1b', fontSize: 13, marginBottom: 16, background: '#fee2e2', padding: 12 }}>{error}</p>}
                  <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                      <div>
                        <label style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 6 }}>Name *</label>
                        <input className="input-base" required placeholder="Your full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 6 }}>Phone *</label>
                        <input className="input-base" required placeholder="+91 00000 00000" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                      </div>
                    </div>
                    <div>
                      <label style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 6 }}>Email</label>
                      <input className="input-base" type="email" placeholder="your@email.com (optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    </div>
                    <div>
                      <label style={{ fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: '#888', display: 'block', marginBottom: 6 }}>Message</label>
                      <textarea className="input-base" rows={5} placeholder="Tell us about your project, dimensions, budget…" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} style={{ resize: 'vertical' }} />
                    </div>
                    <button className="btn-gold" type="submit" disabled={submitting} style={{ marginTop: 8 }}>
                      {submitting ? 'Sending…' : 'Send Enquiry'}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div></Reveal>
    </div>
  )
}
