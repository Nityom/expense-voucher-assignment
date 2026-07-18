import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatusBadge from '../../components/StatusBadge'
import { toast } from 'react-toastify'

function StatCard({ title, value, colorClass }) {
  return (
    <div className="card">
      <p className="text-sm text-gray-500">{title}</p>
      <p className={`text-3xl font-bold mt-1 ${colorClass}`}>{value}</p>
    </div>
  )
}

export default function DirectorDashboard() {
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
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Director Dashboard</h1>
        <Link to="/director/pending" className="btn-primary">
          Pending ({stats?.pendingApproval ?? 0})
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Pending Approval" value={stats?.pendingApproval ?? 0} colorClass="text-yellow-600" />
        <StatCard title="Approved Today" value={stats?.approvedToday ?? 0} colorClass="text-green-600" />
        <StatCard title="Rejected Today" value={stats?.rejectedToday ?? 0} colorClass="text-red-600" />
        <StatCard
          title="Total Pending Amount"
          value={`₹${parseFloat(stats?.totalPendingAmount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
          colorClass="text-blue-700"
        />
      </div>

      <div className="card">
        <h2 className="text-base font-semibold mb-4">Recent Voucher Activity</h2>
        {stats?.recentActivity?.length > 0 ? (
          <div className="space-y-2">
            {stats.recentActivity.map((v) => (
              <div key={v.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <div>
                  <p className="text-sm font-medium">{v.voucherNumber} — {v.expenseTitle}</p>
                  <p className="text-xs text-gray-500">
                    {v.employee?.name} · ₹{parseFloat(v.amount).toLocaleString('en-IN')} · {new Date(v.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3 ml-4">
                  <StatusBadge status={v.status} />
                  <Link to={`/director/vouchers/${v.id}`} className="text-sm text-blue-600 hover:underline whitespace-nowrap">View</Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">No recent activity</p>
        )}
      </div>
    </div>
  )
}
