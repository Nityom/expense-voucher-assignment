import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import { toast } from 'react-toastify'

function StatCard({ title, value, colorClass }) {
  return (
    <div className="card">
      <p className="text-sm text-gray-500">{title}</p>
      <p className={`text-3xl font-bold mt-1 ${colorClass}`}>{value}</p>
    </div>
  )
}

export default function EmployeeDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/dashboard')
      .then((res) => setStats(res.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner />

  const fmt = (n) =>
    `₹${parseFloat(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
        <Link to="/employee/vouchers/create" className="btn-primary">
          + New Voucher
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard title="Total Vouchers" value={stats?.totalVouchers ?? 0} colorClass="text-blue-600" />
        <StatCard title="Draft" value={stats?.draftVouchers ?? 0} colorClass="text-gray-600" />
        <StatCard title="Pending Approval" value={stats?.pendingApproval ?? 0} colorClass="text-yellow-600" />
        <StatCard title="Approved" value={stats?.approvedVouchers ?? 0} colorClass="text-green-600" />
        <StatCard title="Rejected" value={stats?.rejectedVouchers ?? 0} colorClass="text-red-600" />
        <StatCard title="Total Amount Claimed" value={fmt(stats?.totalAmountClaimed)} colorClass="text-blue-700" />
      </div>

      <div className="card">
        <h2 className="text-base font-semibold mb-3">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/employee/vouchers/create" className="btn-primary">Create New Voucher</Link>
          <Link to="/employee/vouchers" className="btn-secondary">View My Vouchers</Link>
        </div>
      </div>
    </div>
  )
}
