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

export default function AccountsDashboard() {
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

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Accounts Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard title="Total Vouchers" value={stats?.totalVouchers ?? 0} colorClass="text-blue-600" />
        <StatCard title="Pending Approval" value={stats?.pendingApproval ?? 0} colorClass="text-yellow-600" />
        <StatCard title="Approved" value={stats?.approvedVouchers ?? 0} colorClass="text-green-600" />
        <StatCard title="Rejected" value={stats?.rejectedVouchers ?? 0} colorClass="text-red-600" />
        <StatCard
          title="Total Approved Expense"
          value={`₹${parseFloat(stats?.totalApprovedExpense ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
          colorClass="text-blue-700"
        />
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold">Recently Approved Vouchers</h2>
          <Link to="/accounts/vouchers?status=approved" className="text-sm text-blue-600 hover:underline">View all</Link>
        </div>
        {stats?.recentApproved?.length > 0 ? (
          <div className="space-y-2">
            {stats.recentApproved.map((v) => (
              <div key={v.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div>
                  <p className="text-sm font-medium">{v.voucherNumber} — {v.expenseTitle}</p>
                  <p className="text-xs text-gray-500">
                    {v.employee?.name} · ₹{parseFloat(v.amount).toLocaleString('en-IN')}
                    {v.approvalDate && ` · Approved ${new Date(v.approvalDate).toLocaleDateString()}`}
                  </p>
                </div>
                <Link to={`/accounts/vouchers/${v.id}`} className="text-sm text-blue-600 hover:underline ml-4 whitespace-nowrap">View</Link>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No approved vouchers yet</p>
        )}
      </div>
    </div>
  )
}
