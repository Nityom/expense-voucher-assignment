import React from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const roleLabels = { employee: 'Employee', director: 'Director', accounts: 'Accounts Team' }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-blue-700 text-white flex items-center px-4 shadow-md">
      <button
        onClick={onMenuClick}
        className="lg:hidden mr-4 p-1 rounded hover:bg-blue-600 transition-colors"
        aria-label="Toggle menu"
      >
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div className="flex items-center space-x-2">
        <svg className="h-7 w-7 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <span className="font-bold text-base hidden sm:block">Expense Voucher System</span>
        <span className="font-bold sm:hidden">EVS</span>
      </div>

      <div className="ml-auto flex items-center space-x-3">
        {user && (
          <>
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium leading-tight">{user.name}</p>
              <p className="text-xs text-blue-200 leading-tight">{roleLabels[user.role]}</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-sm font-bold flex-shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <button
              onClick={handleLogout}
              className="text-xs bg-blue-600 hover:bg-blue-500 border border-blue-500 px-3 py-1.5 rounded transition-colors"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </header>
  )
}
