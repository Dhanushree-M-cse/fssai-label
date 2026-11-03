import { NavLink, useLocation } from 'react-router-dom'
import {
  Home, ScanLine, History, Info, ShieldCheck, X
} from 'lucide-react'

const links = [
  { to: '/',        label: 'Home',          icon: Home      },
  { to: '/verify',  label: 'Verify Label',  icon: ScanLine  },
  { to: '/history', label: 'History',       icon: History   },
  { to: '/about',   label: 'About',         icon: Info      },
]

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Overlay for mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full w-64 bg-navy-700 z-30 flex flex-col
          transform transition-transform duration-300
          ${open ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:z-auto
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-navy-600">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-green-500 flex items-center justify-center">
              <ShieldCheck size={20} className="text-white" />
            </div>
            <div>
              <div className="text-white font-bold text-sm leading-tight">FSSAI</div>
              <div className="text-gray-300 text-xs">Label Verifier</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-6 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={18} />
              <span className="text-sm font-medium">{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-navy-600">
          <p className="text-gray-400 text-xs leading-relaxed">
            AI-powered FSSAI food label compliance screening tool.
          </p>
        </div>
      </aside>
    </>
  )
}
