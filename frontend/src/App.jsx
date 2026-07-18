import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

import Login from './pages/Login'

// Employee
import EmployeeDashboard from './pages/employee/Dashboard'
import CreateVoucher from './pages/employee/CreateVoucher'
import MyVouchers from './pages/employee/MyVouchers'
import EmployeeVoucherDetail from './pages/employee/VoucherDetail'
import EditVoucher from './pages/employee/EditVoucher'

// Director
import DirectorDashboard from './pages/director/Dashboard'
import PendingApprovals from './pages/director/PendingApprovals'
import DirectorAllVouchers from './pages/director/AllVouchers'
import DirectorVoucherDetail from './pages/director/VoucherDetail'

// Accounts
import AccountsDashboard from './pages/accounts/Dashboard'
import AccountsAllVouchers from './pages/accounts/AllVouchers'
import AccountsVoucherDetail from './pages/accounts/VoucherDetail'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Employee */}
          <Route element={<ProtectedRoute allowedRoles={['employee']} />}>
            <Route element={<Layout />}>
              <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
              <Route path="/employee/vouchers" element={<MyVouchers />} />
              <Route path="/employee/vouchers/create" element={<CreateVoucher />} />
              <Route path="/employee/vouchers/:id" element={<EmployeeVoucherDetail />} />
              <Route path="/employee/vouchers/:id/edit" element={<EditVoucher />} />
            </Route>
          </Route>

          {/* Director */}
          <Route element={<ProtectedRoute allowedRoles={['director']} />}>
            <Route element={<Layout />}>
              <Route path="/director/dashboard" element={<DirectorDashboard />} />
              <Route path="/director/pending" element={<PendingApprovals />} />
              <Route path="/director/vouchers" element={<DirectorAllVouchers />} />
              <Route path="/director/vouchers/:id" element={<DirectorVoucherDetail />} />
            </Route>
          </Route>

          {/* Accounts */}
          <Route element={<ProtectedRoute allowedRoles={['accounts']} />}>
            <Route element={<Layout />}>
              <Route path="/accounts/dashboard" element={<AccountsDashboard />} />
              <Route path="/accounts/vouchers" element={<AccountsAllVouchers />} />
              <Route path="/accounts/vouchers/:id" element={<AccountsVoucherDetail />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
