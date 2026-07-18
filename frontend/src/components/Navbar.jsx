import React from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const roleLabels = { employee: 'Employee', director: 'Director', accounts: 'Accounts Team' }
const roleColors = { employee: 'bg-emerald-500', director: 'bg-violet-500', accounts: 'bg-amber-500' }

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white border-b border-gray-200 flex items-center px-4 lg:px-6 shadow-sm">
      {/* Hamburger */}
      <button
        onClick={onMenuClick}
        className="lg:hidden mr-3 p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
        aria-label="Toggle menu"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-md">
          <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div className="hidden sm:block">
          <span className="font-bold text-gray-900 text-sm leading-none">Expense Voucher</span>
          <span className="block text-[10px] text-gray-400 font-semibold tracking-widest uppercase leading-none mt-0.5">ABC Company</span>
        </div>
        <span className="font-bold text-gray-900 sm:hidden text-sm">EVS</span>
      </div>

      {/* Right section */}
      <div className="ml-auto flex items-center gap-3">
        {user && (
          <>
            {/* User info */}
            <div className="hidden sm:flex items-center gap-2.5 pr-3 border-r border-gray-200">
              <div className={`w-8 h-8 rounded-full ${roleColors[user.role] || 'bg-blue-500'} flex items-center justify-center text-xs font-bold text-white flex-shrink-0 shadow-sm`}>
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="text-right leading-none">
                <p className="text-sm font-semibold text-gray-800">{user.name}</p>
                <p className="text-[11px] text-gray-400 mt-0.5">{roleLabels[user.role]}</p>
              </div>
            </div>
            {/* Mobile avatar only */}
            <div className={`sm:hidden w-7 h-7 rounded-full ${roleColors[user.role] || 'bg-blue-500'} flex items-center justify-center text-xs font-bold text-white`}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 border border-gray-200 hover:border-red-200 transition-all duration-150"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </>
        )}
      </div>
    </header>
  )
}
