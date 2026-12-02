import { useState, useEffect, useRef } from 'react'
import { Eye, EyeOff, ImagePlus } from 'lucide-react'
import api from '../../services/api'
import useAuthStore from '../../store/useAuthStore'
import useSettingsStore from '../../store/useSettingsStore'

function Alert({ msg }) {
  if (!msg) return null
  return (
    <div style={{ padding: '10px 14px', marginBottom: 18, fontSize: 13, borderRadius: 4, background: msg.type === 'success' ? '#d1fae5' : '#fee2e2', color: msg.type === 'success' ? '#065f46' : '#991b1b', border: `1px solid ${msg.type === 'success' ? '#6ee7b7' : '#fca5a5'}` }}>
      {msg.text}
    </div>
  )
}

function Field({ label, error, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: error ? '#dc2626' : '#6B7280', marginBottom: 6, fontWeight: 600 }}>{label}</label>
      {children}
      {error && <p style={{ fontSize: 11, color: '#dc2626', margin: '4px 0 0' }}>{error}</p>}
    </div>
  )
}

export default function SettingsPage() {
  const { user, loadUser } = useAuthStore()
  const { settings, fetchSettings, updateSettings } = useSettingsStore()
  const [tab, setTab] = useState('business')

  // Profile tab
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' })
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMsg, setProfileMsg] = useState(null)

  // Password tab
  const [pw, setPw] = useState({ current: '', newPw: '', confirm: '' })
  const [showPw, setShowPw] = useState(false)
  const [pwSaving, setPwSaving] = useState(false)
  const [pwMsg, setPwMsg] = useState(null)

  // Business info tab
  const [biz, setBiz] = useState({ business_name: '', tagline: '', phone: '', email: '', address: '', hours: '', whatsapp: '', instagram: '', facebook: '' })
  const [bizSaving, setBizSaving] = useState(false)
  const [bizMsg, setBizMsg] = useState(null)
  const [bizErrors, setBizErrors] = useState({})

  // About page images tab
  const [aboutFiles, setAboutFiles] = useState([null, null, null, null])
  const [aboutPreviews, setAboutPreviews] = useState([null, null, null, null])
  const [aboutSaving, setAboutSaving] = useState(false)
  const [aboutMsg, setAboutMsg] = useState(null)
  const aboutRefs = useRef([null, null, null, null])

  useEffect(() => () => {
    aboutPreviews.forEach((url) => { if (url) URL.revokeObjectURL(url) })
  }, [])

  useEffect(() => { fetchSettings() }, [])
  useEffect(() => {
    if (settings) setBiz({
      business_name: settings.business_name || '',
      tagline: settings.tagline || '',
      phone: settings.phone || '',
      email: settings.email || '',
      address: settings.address || '',
      hours: settings.hours || '',
      whatsapp: settings.whatsapp || '',
      instagram: settings.instagram || '',
      facebook: settings.facebook || '',
    })
  }, [settings])

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setProfileSaving(true); setProfileMsg(null)
    try {
      await api.put('/auth/profile', profile)
      await loadUser()
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' })
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update profile.' })
    } finally { setProfileSaving(false) }
  }

  const handlePwSave = async (e) => {
    e.preventDefault()
    if (pw.newPw !== pw.confirm) { setPwMsg({ type: 'error', text: 'New passwords do not match.' }); return }
    if (pw.newPw.length < 8) { setPwMsg({ type: 'error', text: 'Password must be at least 8 characters.' }); return }
    setPwSaving(true); setPwMsg(null)
    try {
      await api.put('/auth/password', { current_password: pw.current, new_password: pw.newPw })
      setPw({ current: '', newPw: '', confirm: '' })
      setPwMsg({ type: 'success', text: 'Password changed successfully.' })
    } catch (err) {
      setPwMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password.' })
    } finally { setPwSaving(false) }
  }

  const handleAboutImageChange = (index, file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) { setAboutMsg({ type: 'error', text: 'Please select an image file.' }); return }
    if (file.size > 10 * 1024 * 1024) { setAboutMsg({ type: 'error', text: 'Image must be under 10 MB.' }); return }
    const prev = [...aboutPreviews]
    if (prev[index]) URL.revokeObjectURL(prev[index])
    prev[index] = URL.createObjectURL(file)
    setAboutPreviews(prev)
    const files = [...aboutFiles]
    files[index] = file
    setAboutFiles(files)
    setAboutMsg(null)
  }

  const handleAboutSave = async (e) => {
    e.preventDefault()
    if (!aboutFiles.some(Boolean)) { setAboutMsg({ type: 'error', text: 'Please select at least one image to upload.' }); return }
    setAboutSaving(true); setAboutMsg(null)
    try {
      const fd = new FormData()
      aboutFiles.forEach((f, i) => { if (f) fd.append(`about_img_${i + 1}`, f) })
      await api.put('/settings', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      await fetchSettings(true)
      setAboutMsg({ type: 'success', text: 'About page images updated. Changes are live on the website.' })
      setAboutFiles([null, null, null, null])
      setAboutPreviews((prev) => { prev.forEach((url) => { if (url) URL.revokeObjectURL(url) }); return [null, null, null, null] })
    } catch (err) {
      setAboutMsg({ type: 'error', text: err.response?.data?.message || 'Failed to upload images.' })
    } finally { setAboutSaving(false) }
  }

  const validateBiz = () => {
    const errors = {}
    if (biz.phone) {
      const digits = biz.phone.replace(/\D/g, '')
      if (digits.length < 10 || digits.length > 15) errors.phone = 'Enter a valid phone number (10–15 digits).'
      else if (digits.length === 10 && !/^[6-9]/.test(digits)) errors.phone = 'Indian mobile numbers must start with 6, 7, 8 or 9.'
    }
    if (biz.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(biz.email)) {
      errors.email = 'Enter a valid email address (e.g. info@yourbusiness.com).'
    }
    if (biz.whatsapp) {
      const digits = biz.whatsapp.replace(/\D/g, '')
      if (digits.length < 10 || digits.length > 15) errors.whatsapp = 'Enter a valid WhatsApp number (10–15 digits).'
    }
    if (biz.instagram && !/^https?:\/\//i.test(biz.instagram)) {
      errors.instagram = 'Must be a full URL starting with https://'
    }
    if (biz.facebook && !/^https?:\/\//i.test(biz.facebook)) {
      errors.facebook = 'Must be a full URL starting with https://'
    }
    return errors
  }

  const handleBizSave = async (e) => {
    e.preventDefault()
    const errors = validateBiz()
    if (Object.keys(errors).length) { setBizErrors(errors); return }
    setBizErrors({})
    setBizSaving(true); setBizMsg(null)
    try {
      await updateSettings(biz)
      await fetchSettings(true)
      setBizMsg({ type: 'success', text: 'Business info updated. Changes are live on the website.' })
    } catch (err) {
      setBizMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save settings.' })
    } finally { setBizSaving(false) }
  }

  const tabs = [
    { key: 'business', label: 'Business Info' },
    { key: 'about', label: 'About Page Images' },
    { key: 'profile', label: 'Profile' },
    { key: 'password', label: 'Change Password' },
  ]

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 style={{ fontSize: 24, fontWeight: 600, margin: '0 0 24px' }}>Settings</h1>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid #E5E7EB', marginBottom: 28 }}>
        {tabs.map(({ key, label }) => (
          <button key={key} onClick={() => setTab(key)}
            style={{ padding: '10px 20px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: tab === key ? 600 : 400, color: tab === key ? '#C9A84C' : '#6B7280', borderBottom: tab === key ? '2px solid #C9A84C' : '2px solid transparent', marginBottom: -2 }}>
            {label}
          </button>
        ))}
      </div>

      {/* Business Info Tab */}
      {tab === 'business' && (
        <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 28 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 6px' }}>Business Information</h3>
          <p style={{ fontSize: 12, color: '#9CA3AF', margin: '0 0 20px' }}>These details appear on the Contact page, Navbar, Footer, and Product pages across your website.</p>
          <Alert msg={bizMsg} />
          <form onSubmit={handleBizSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <Field label="Business Name">
                <input className="input-base" value={biz.business_name} onChange={(e) => setBiz((b) => ({ ...b, business_name: e.target.value }))} placeholder="Shivshakti Distributers" />
              </Field>
              <Field label="Tagline">
                <input className="input-base" value={biz.tagline} onChange={(e) => setBiz((b) => ({ ...b, tagline: e.target.value }))} placeholder="Premium Marble & Tiles Showroom" />
              </Field>
            </div>
            <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: 16 }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <Field label="Phone Number" error={bizErrors.phone}>
                <input className="input-base" value={biz.phone} onChange={(e) => { setBiz((b) => ({ ...b, phone: e.target.value })); setBizErrors((err) => ({ ...err, phone: undefined })) }} placeholder="+91 98765 43210" style={bizErrors.phone ? { borderColor: '#dc2626' } : {}} />
              </Field>
              <Field label="Email Address" error={bizErrors.email}>
                <input className="input-base" value={biz.email} onChange={(e) => { setBiz((b) => ({ ...b, email: e.target.value })); setBizErrors((err) => ({ ...err, email: undefined })) }} placeholder="info@yourbusiness.com" style={bizErrors.email ? { borderColor: '#dc2626' } : {}} />
              </Field>
            </div>
            <Field label="Address">
              <input className="input-base" value={biz.address} onChange={(e) => setBiz((b) => ({ ...b, address: e.target.value }))} placeholder="14, Industrial Area, Sector 7, New Delhi" />
            </Field>
            <Field label="Business Hours">
              <input className="input-base" value={biz.hours} onChange={(e) => setBiz((b) => ({ ...b, hours: e.target.value }))} placeholder="Mon–Sat: 10AM – 7PM" />
            </Field>

            <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: 16, marginTop: 4 }}>
              <p style={{ fontSize: 12, color: '#9CA3AF', margin: '0 0 14px', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>Social Media (optional)</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Field label="WhatsApp Number" error={bizErrors.whatsapp}>
                  <input className="input-base" value={biz.whatsapp} onChange={(e) => { setBiz((b) => ({ ...b, whatsapp: e.target.value })); setBizErrors((err) => ({ ...err, whatsapp: undefined })) }} placeholder="+91 98765 43210" style={bizErrors.whatsapp ? { borderColor: '#dc2626' } : {}} />
                </Field>
                <Field label="Instagram URL" error={bizErrors.instagram}>
                  <input className="input-base" value={biz.instagram} onChange={(e) => { setBiz((b) => ({ ...b, instagram: e.target.value })); setBizErrors((err) => ({ ...err, instagram: undefined })) }} placeholder="https://instagram.com/yourbusiness" style={bizErrors.instagram ? { borderColor: '#dc2626' } : {}} />
                </Field>
                <Field label="Facebook URL" error={bizErrors.facebook}>
                  <input className="input-base" value={biz.facebook} onChange={(e) => { setBiz((b) => ({ ...b, facebook: e.target.value })); setBizErrors((err) => ({ ...err, facebook: undefined })) }} placeholder="https://facebook.com/yourbusiness" style={bizErrors.facebook ? { borderColor: '#dc2626' } : {}} />
                </Field>
              </div>
            </div>

            <div style={{ paddingTop: 8 }}>
              <button type="submit" className="btn-gold" disabled={bizSaving} style={{ justifyContent: 'center', minWidth: 160 }}>
                {bizSaving ? 'Saving…' : 'Save & Publish'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* About Images Tab */}
      {tab === 'about' && (
        <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 28 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 6px' }}>About Page Gallery</h3>
          <p style={{ fontSize: 12, color: '#9CA3AF', margin: '0 0 20px' }}>These 4 images appear in the 2×2 grid on the About page. You can update any image independently.</p>
          <Alert msg={aboutMsg} />
          <form onSubmit={handleAboutSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
              {[0, 1, 2, 3].map((i) => {
                const existing = settings?.[`about_img_${i + 1}`]
                const preview = aboutPreviews[i]
                const displayUrl = preview || existing
                return (
                  <div key={i} style={{ border: '1px solid #E5E7EB', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ position: 'relative', aspectRatio: '1/1', background: '#F5F0E8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {displayUrl ? (
                        <img src={displayUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      ) : (
                        <ImagePlus size={28} style={{ color: '#D1D5DB' }} />
                      )}
                      {preview && (
                        <span style={{ position: 'absolute', top: 6, right: 6, background: '#10b981', color: '#fff', fontSize: 9, padding: '2px 6px', borderRadius: 2, letterSpacing: 0.5 }}>NEW</span>
                      )}
                    </div>
                    <div style={{ padding: '10px 12px', borderTop: '1px solid #E5E7EB' }}>
                      <p style={{ fontSize: 11, color: '#6B7280', margin: '0 0 8px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Image {i + 1}</p>
                      <input
                        ref={(el) => { aboutRefs.current[i] = el }}
                        type="file" accept="image/*" style={{ display: 'none' }}
                        onChange={(e) => handleAboutImageChange(i, e.target.files?.[0])}
                      />
                      <button type="button"
                        onClick={() => aboutRefs.current[i]?.click()}
                        style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 10px', background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 4, cursor: 'pointer', fontSize: 11, color: '#374151' }}>
                        <ImagePlus size={12} />
                        {displayUrl ? 'Replace' : 'Upload'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
            <button type="submit" className="btn-gold" disabled={aboutSaving} style={{ justifyContent: 'center', minWidth: 180 }}>
              {aboutSaving ? 'Uploading…' : 'Save About Images'}
            </button>
          </form>
        </div>
      )}

      {/* Profile Tab */}
      {tab === 'profile' && (
        <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 28 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 20px' }}>Account Profile</h3>
          <Alert msg={profileMsg} />
          <form onSubmit={handleProfileSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Field label="Full Name"><input className="input-base" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} required /></Field>
            <Field label="Email Address"><input className="input-base" type="email" value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} required /></Field>
            <Field label="Role"><input className="input-base" value={user?.role || ''} disabled style={{ background: '#F9FAFB', color: '#9CA3AF', cursor: 'not-allowed', textTransform: 'capitalize' }} /></Field>
            <div style={{ paddingTop: 8 }}>
              <button type="submit" className="btn-gold" disabled={profileSaving} style={{ justifyContent: 'center', minWidth: 140 }}>
                {profileSaving ? 'Saving…' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Password Tab */}
      {tab === 'password' && (
        <div style={{ background: '#fff', border: '1px solid #E5E7EB', padding: 28 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 20px' }}>Change Password</h3>
          <Alert msg={pwMsg} />
          <form onSubmit={handlePwSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[{ key: 'current', label: 'Current Password', placeholder: '••••••••' }, { key: 'newPw', label: 'New Password', placeholder: 'Min. 8 characters' }, { key: 'confirm', label: 'Confirm New Password', placeholder: '••••••••' }].map(({ key, label, placeholder }) => (
              <Field key={key} label={label}>
                <div style={{ position: 'relative' }}>
                  <input className="input-base" type={showPw ? 'text' : 'password'} placeholder={placeholder} value={pw[key]} onChange={(e) => setPw((p) => ({ ...p, [key]: e.target.value }))} required style={{ paddingRight: 44 }} />
                  {key === 'newPw' && (
                    <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#888' }}>
                      {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  )}
                </div>
              </Field>
            ))}
            <div style={{ paddingTop: 8 }}>
              <button type="submit" className="btn-gold" disabled={pwSaving} style={{ justifyContent: 'center', minWidth: 160 }}>
                {pwSaving ? 'Changing…' : 'Change Password'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
