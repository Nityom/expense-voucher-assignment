import React from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navLinks = {
  employee: [
    { to: '/employee/dashboard', label: 'Dashboard' },
    { to: '/employee/vouchers', label: 'My Vouchers' },
    { to: '/employee/vouchers/create', label: 'Create Voucher' },
  ],
  director: [
    { to: '/director/dashboard', label: 'Dashboard' },
    { to: '/director/pending', label: 'Pending Approvals' },
    { to: '/director/vouchers', label: 'All Vouchers' },
  ],
  accounts: [
    { to: '/accounts/dashboard', label: 'Dashboard' },
    { to: '/accounts/vouchers', label: 'All Vouchers' },
  ],
}

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth()
  const links = user ? navLinks[user.role] || [] : []

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={[
          'fixed top-16 left-0 bottom-0 w-64 bg-white border-r border-gray-200 z-40',
          'transform transition-transform duration-200 ease-in-out',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          'lg:translate-x-0',
        ].join(' ')}
      >
        <nav className="p-4 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              onClick={onClose}
              className={({ isActive }) =>
                [
                  'flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                ].join(' ')
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  )
}
