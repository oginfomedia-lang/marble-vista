import { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, Tags, Warehouse, MessageSquare,
  LogOut, Menu, ChevronLeft, ChevronRight, Settings,
} from 'lucide-react'
import useAuthStore from '../store/useAuthStore'
import useSettingsStore from '../store/useSettingsStore'

const navItems = [
  { to: '/admin/dashboard',  icon: LayoutDashboard, label: 'Dashboard'  },
  { to: '/admin/products',   icon: Package,          label: 'Products'   },
  { to: '/admin/categories', icon: Tags,             label: 'Categories' },
  { to: '/admin/inventory',  icon: Warehouse,        label: 'Inventory'  },
  { to: '/admin/enquiries',  icon: MessageSquare,    label: 'Enquiries'  },
  { to: '/admin/settings',   icon: Settings,         label: 'Settings'   },
]

const SIDEBAR_W = 240

function NavItem({ to, icon: Icon, label, collapsed }) {
  const [hovered, setHovered] = useState(false)
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '13px 20px',
        textDecoration: 'none',
        color: isActive ? '#C9A84C' : hovered ? '#ffffff' : '#9CA3AF',
        background: isActive ? 'rgba(201,168,76,0.10)' : hovered ? 'rgba(255,255,255,0.05)' : 'transparent',
        borderLeft: isActive ? '3px solid #C9A84C' : '3px solid transparent',
        fontSize: 13,
        fontWeight: isActive ? 600 : 400,
        whiteSpace: 'nowrap',
        transition: 'color 0.15s, background 0.15s',
        letterSpacing: 0.2,
      })}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Icon size={17} style={{ flexShrink: 0 }} />
      {!collapsed && <span>{label}</span>}
    </NavLink>
  )
}

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuthStore()
  const { settings, fetchSettings } = useSettingsStore()
  const navigate = useNavigate()
  useEffect(() => { fetchSettings() }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/admin/login')
  }

  const w = collapsed ? 64 : SIDEBAR_W

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F4F5F7' }}>
      {/* Sidebar */}
      <aside style={{
        width: w,
        flexShrink: 0,
        background: '#1C1C1C',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s ease',
        overflow: 'hidden',
        position: 'fixed',
        top: 0,
        bottom: 0,
        left: 0,
        zIndex: 50,
      }}>
        {/* Logo */}
        <div style={{ padding: '20px 16px', borderBottom: '1px solid #2a2a2a', display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 68 }}>
          {!collapsed && (
            <div>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: 18, color: '#fff', letterSpacing: 2 }}>
                {(() => {
                  const name = (settings?.business_name || 'SHIVSHAKTI DISTRIBUTERS').toUpperCase()
                  const words = name.split(' ')
                  if (words.length === 1) return <span style={{ color: '#C9A84C' }}>{words[0]}</span>
                  const abbrev = words.slice(1).map(w => w[0]).join('') + '.'
                  return <>{words[0]}<span style={{ color: '#C9A84C' }}> {abbrev}</span></>
                })()}
              </span>
              <p style={{ fontSize: 9, letterSpacing: 2, color: '#555', textTransform: 'uppercase', margin: '3px 0 0' }}>Admin Panel</p>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            style={{ background: 'rgba(255,255,255,0.05)', border: 'none', cursor: 'pointer', color: '#888', padding: '6px', borderRadius: 4, marginLeft: collapsed ? 'auto' : 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, paddingTop: 8, paddingBottom: 8, overflowY: 'auto' }}>
          {navItems.map((item) => (
            <NavItem key={item.to} {...item} collapsed={collapsed} />
          ))}
        </nav>

        {/* User + logout */}
        <div style={{ borderTop: '1px solid #2a2a2a', padding: collapsed ? '16px 12px' : '16px 20px' }}>
          {!collapsed && user && (
            <div style={{ marginBottom: 14 }}>
              <p style={{ fontSize: 13, color: '#fff', margin: 0, fontWeight: 500 }}>{user.name}</p>
              <p style={{ fontSize: 11, color: '#666', margin: '3px 0 0', textTransform: 'capitalize' }}>{user.role}</p>
            </div>
          )}
          <button
            onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', color: '#666', fontSize: 12, padding: 0, width: '100%', letterSpacing: 0.5 }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#ff6b6b' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#666' }}
          >
            <LogOut size={15} />
            {!collapsed && 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main content area */}
      <div style={{ marginLeft: w, flex: 1, transition: 'margin-left 0.25s ease', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top header */}
        <header style={{ background: '#fff', borderBottom: '1px solid #E5E7EB', padding: '0 24px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 40 }}>
          <button
            onClick={() => setCollapsed(!collapsed)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', padding: 4, display: 'flex' }}
          >
            <Menu size={20} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {user && (
              <span style={{ fontSize: 12, color: '#6B7280' }}>{user.name}</span>
            )}
            <div style={{ width: 32, height: 32, background: '#C9A84C', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: '#fff', fontWeight: 700 }}>
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: 28, overflowX: 'hidden' }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
