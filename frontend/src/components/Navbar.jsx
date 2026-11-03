import { useState, useEffect } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  ShieldCheck, Home, ScanLine, Clock, Info,
  Camera, Moon, Sun
} from 'lucide-react'

export default function Navbar({ onNewScan }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('fssai_theme') === 'dark'
  })

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('fssai_theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('fssai_theme', 'light')
    }
  }, [darkMode])

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev)
  }

  const handleNewScanClick = () => {
    if (onNewScan) {
      onNewScan()
    }
    navigate('/verify')
  }

  return (
    <header className="bg-[#186438] text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        
        {/* Left: Brand Logo & Title */}
        <NavLink to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-lg bg-white/15 border border-white/30 flex items-center justify-center shadow-inner group-hover:bg-white/25 transition-colors">
            <ShieldCheck size={22} className="text-white" strokeWidth={2.3} />
          </div>
          <div>
            <div className="font-bold text-base md:text-lg leading-tight tracking-tight text-white flex items-center gap-1.5">
              FSSAI Verifier
            </div>
            <div className="text-[9px] md:text-[10px] font-semibold text-emerald-200 tracking-wider uppercase leading-none mt-0.5">
              FOOD LABEL COMPLIANCE SCREENING
            </div>
          </div>
        </NavLink>

        {/* Center: Main Navigation */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs md:text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/20 text-white font-semibold'
                  : 'text-emerald-100 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <Home size={15} />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/verify"
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs md:text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/20 text-white font-semibold shadow-sm'
                  : 'text-emerald-100 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <ScanLine size={15} />
            <span>Check FSSAI Label</span>
          </NavLink>

          <NavLink
            to="/history"
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs md:text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/20 text-white font-semibold'
                  : 'text-emerald-100 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <Clock size={15} />
            <span>History</span>
          </NavLink>

          <NavLink
            to="/regulations"
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs md:text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/20 text-white font-semibold'
                  : 'text-emerald-100 hover:text-white hover:bg-white/10'
              }`
            }
          >
            <Info size={15} />
            <span>Regulations Guide</span>
          </NavLink>
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleNewScanClick}
            className="border border-white/80 hover:bg-white/15 text-white rounded-md px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            title="Start New Label Scan"
          >
            <Camera size={14} />
            <span>New Scan</span>
          </button>

          <button
            onClick={toggleDarkMode}
            className="text-emerald-100 hover:text-white p-1.5 rounded-md hover:bg-white/15 transition-colors cursor-pointer"
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>

      </div>

      {/* Mobile Sub-Navigation Bar */}
      <div className="md:hidden flex items-center justify-around py-2 border-t border-emerald-700/60 text-xs px-2 bg-[#14532d]">
        <NavLink to="/" end className="flex items-center gap-1 text-emerald-100">
          <Home size={13} /> Home
        </NavLink>
        <NavLink to="/verify" className="flex items-center gap-1 text-white font-bold">
          <ScanLine size={13} /> Check Label
        </NavLink>
        <NavLink to="/history" className="flex items-center gap-1 text-emerald-100">
          <Clock size={13} /> History
        </NavLink>
        <NavLink to="/regulations" className="flex items-center gap-1 text-emerald-100">
          <Info size={13} /> Guide
        </NavLink>
      </div>
    </header>
  )
}
