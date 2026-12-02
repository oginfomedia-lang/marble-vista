import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { ChevronUp } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import useSettingsStore from '../store/useSettingsStore'

export default function CustomerLayout() {
  const { settings } = useSettingsStore()
  const wa = settings?.whatsapp?.replace(/\D/g, '')
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
      {wa && (
        <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="whatsapp-float" aria-label="Chat on WhatsApp">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="#fff">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
            <path d="M11.976 2C6.456 2 2 6.455 2 11.976c0 1.896.52 3.666 1.426 5.189L2 22l4.969-1.398A9.934 9.934 0 0011.976 22C17.496 22 22 17.545 22 12.024 22 6.502 17.496 2 11.976 2zm0 18.153a8.14 8.14 0 01-4.396-1.283l-.315-.187-3.258.917.927-3.167-.206-.326a8.14 8.14 0 01-1.251-4.11c0-4.502 3.65-8.153 8.153-8.153 4.503 0 8.154 3.651 8.154 8.153 0 4.501-3.651 8.156-8.154 8.156z"/>
          </svg>
        </a>
      )}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        style={{
          position: 'fixed', bottom: 90, right: 28,
          width: 44, height: 44,
          background: '#1C1C1C', border: '1px solid rgba(201,168,76,0.4)',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: showTop ? 1 : 0,
          transform: showTop ? 'translateY(0)' : 'translateY(10px)',
          transition: 'opacity 0.3s ease, transform 0.3s ease',
          pointerEvents: showTop ? 'auto' : 'none',
          zIndex: 998,
        }}>
        <ChevronUp size={18} style={{ color: '#C9A84C' }} />
      </button>
    </>
  )
}
