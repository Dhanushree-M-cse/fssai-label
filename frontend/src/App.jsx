import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import VerifyLabel from './pages/VerifyLabel'
import History from './pages/History'
import RegulationsGuide from './pages/RegulationsGuide'
import Login from './pages/Login'
import Register from './pages/Register'

export default function App() {
  const [scanKey, setScanKey] = useState(0)

  const handleNewScan = () => {
    // Incrementing key forces a clean reset of the VerifyLabel component
    setScanKey(prev => prev + 1)
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#f8faf8] dark:bg-slate-900 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
          
          {/* Top Navbar */}
          <Navbar onNewScan={handleNewScan} />

          {/* Main Content Area */}
          <main className="flex-1 w-full pb-12">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/verify"
                element={
                  <ProtectedRoute>
                    <VerifyLabel key={scanKey} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/history"
                element={
                  <ProtectedRoute>
                    <History />
                  </ProtectedRoute>
                }
              />
              <Route path="/regulations" element={<RegulationsGuide />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* Toast Notifications */}
          <ToastContainer
            position="top-right"
            autoClose={3500}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            theme="light"
          />

        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}
