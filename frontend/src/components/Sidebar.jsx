import React from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const roleLabels = { employee: 'Employee', director: 'Director', accounts: 'Accounts Team' }
const roleColors = { employee: 'text-emerald-600 bg-emerald-50', director: 'text-violet-600 bg-violet-50', accounts: 'text-amber-600 bg-amber-50' }

// Inline SVG icons
const icons = {
  dashboard: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  ),
  myVouchers: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  create: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  ),
  pending: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  allVouchers: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    </svg>
  ),
}

const navLinks = {
  employee: [
    { to: '/employee/dashboard', label: 'Dashboard', icon: icons.dashboard },
    { to: '/employee/vouchers', label: 'My Vouchers', icon: icons.myVouchers },
    { to: '/employee/vouchers/create', label: 'Create Voucher', icon: icons.create },
  ],
  director: [
    { to: '/director/dashboard', label: 'Dashboard', icon: icons.dashboard },
    { to: '/director/pending', label: 'Pending Approvals', icon: icons.pending },
    { to: '/director/vouchers', label: 'All Vouchers', icon: icons.allVouchers },
  ],
  accounts: [
    { to: '/accounts/dashboard', label: 'Dashboard', icon: icons.dashboard },
    { to: '/accounts/vouchers', label: 'All Vouchers', icon: icons.allVouchers },
  ],
}

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth()
  const links = user ? navLinks[user.role] || [] : []
  const roleColorCls = user ? roleColors[user.role] || 'text-blue-600 bg-blue-50' : ''

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={[
          'fixed top-16 left-0 bottom-0 w-64 bg-white border-r border-gray-100 z-40 flex flex-col',
          'transform transition-transform duration-200 ease-in-out',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          'lg:translate-x-0',
        ].join(' ')}
      >
        {/* Role pill */}
        {user && (
          <div className="px-4 pt-4 pb-3 border-b border-gray-100">
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${roleColorCls}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
              {roleLabels[user.role]}
            </span>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              onClick={onClose}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  <span className={isActive ? 'text-white' : 'text-gray-400'}>{link.icon}</span>
                  {link.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100">
          <p className="text-[10px] text-gray-400 text-center uppercase tracking-widest font-medium">
            Expense Voucher System
          </p>
        </div>
      </aside>
    </>
  )
}
