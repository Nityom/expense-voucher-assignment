import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatusBadge from '../../components/StatusBadge'
import { toast } from 'react-toastify'

function StatCard({ title, value, color, bg, icon }) {
  return (
    <div className="card flex items-start gap-4 hover:shadow-md transition-shadow duration-200">
      <div className={`rounded-xl p-2.5 ${bg} ${color} flex-shrink-0`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{title}</p>
        <p className={`text-2xl font-bold mt-0.5 ${color} truncate`}>{value}</p>
      </div>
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

  const fmt = (n) =>
    `₹${parseFloat(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

  const cards = [
    {
      title: 'Pending Approval',
      value: stats?.pendingApproval ?? 0,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      icon: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    },
    {
      title: 'Approved Today',
      value: stats?.approvedToday ?? 0,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      icon: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    },
    {
      title: 'Rejected Today',
      value: stats?.rejectedToday ?? 0,
      color: 'text-red-600',
      bg: 'bg-red-50',
      icon: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    },
    {
      title: 'Total Pending Amount',
      value: fmt(stats?.totalPendingAmount),
      color: 'text-blue-700',
      bg: 'bg-blue-50',
      icon: <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="page-title">Director Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">Review and manage expense approvals.</p>
        </div>
        <Link to="/director/pending" className="btn-primary shrink-0">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Pending ({stats?.pendingApproval ?? 0})
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => <StatCard key={c.title} {...c} />)}
      </div>

      <div className="card">
        <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">Recent Voucher Activity</h2>
        {stats?.recentActivity?.length > 0 ? (
          <div className="space-y-2">
            {stats.recentActivity.map((v) => (
              <div className="flex flex-wrap items-start justify-between gap-2 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">{v.voucherNumber} — {v.expenseTitle}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {v.employee?.name} · ₹{parseFloat(v.amount).toLocaleString('en-IN')} · {new Date(v.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <StatusBadge status={v.status} />
                  <Link to={`/director/vouchers/${v.id}`} className="text-sm font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap">View →</Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-sm text-center py-8">No recent activity</p>
        )}
      </div>
    </div>
  )
}
