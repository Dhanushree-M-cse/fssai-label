import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  ShieldCheck, Home, ScanLine, Clock, Info,
  Camera, Moon, Sun, LogIn, UserPlus, LogOut, User
} from 'lucide-react'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'

export default function Navbar({ onNewScan }) {
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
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

  const handleLogout = async () => {
    await logout()
    toast.info('You have been logged out.')
    navigate('/login')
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
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <div
                className="hidden sm:flex items-center gap-1.5 bg-white/15 border border-white/25 rounded-full px-2.5 py-1 text-xs font-medium text-white max-w-[160px]"
                title={user?.email}
              >
                <User size={13} className="shrink-0 text-emerald-200" />
                <span className="truncate">{user?.full_name || user?.email}</span>
              </div>

              <button
                onClick={handleNewScanClick}
                className="hidden sm:flex border border-white/80 hover:bg-white/15 text-white rounded-md px-3 py-1.5 text-xs font-semibold items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                title="Start New Label Scan"
              >
                <Camera size={14} />
                <span>New Scan</span>
              </button>

              <button
                onClick={handleLogout}
                className="border border-white/50 hover:bg-red-600/80 hover:border-red-400 text-white rounded-md px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                title="Logout"
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className="text-emerald-100 hover:text-white hover:bg-white/10 rounded-md px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <LogIn size={14} />
                <span>Login</span>
              </NavLink>

              <NavLink
                to="/register"
                className="bg-white hover:bg-emerald-50 text-[#186438] rounded-md px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <UserPlus size={14} />
                <span>Register</span>
              </NavLink>
            </>
          )}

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
        {!isAuthenticated && (
          <NavLink to="/login" className="flex items-center gap-1 text-emerald-200 font-semibold">
            <LogIn size={13} /> Login
          </NavLink>
        )}
      </div>
    </header>
  )
}
