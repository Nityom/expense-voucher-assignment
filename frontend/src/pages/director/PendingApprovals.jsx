import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import { toast } from 'react-toastify'

export default function PendingApprovals() {
  const [vouchers, setVouchers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const fetchVouchers = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ status: 'submitted', limit: '50' })
      if (search) params.set('search', search)
      const res = await api.get(`/vouchers?${params}`)
      setVouchers(res.data.vouchers)
    } catch {
      toast.error('Failed to load vouchers')
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => { fetchVouchers() }, [fetchVouchers])

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="page-title">Pending Approvals</h1>
          <p className="text-sm text-gray-500 mt-0.5">Vouchers awaiting your review and decision.</p>
        </div>
        {vouchers.length > 0 && (
          <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 text-sm font-semibold px-3 py-1.5 rounded-full ring-1 ring-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            {vouchers.length} pending
          </span>
        )}
      </div>

      {/* Search */}
      <div className="card py-3">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by voucher #, employee name, title…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input pl-9 max-w-md"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : vouchers.length === 0 ? (
        <div className="card text-center py-20">
          <div className="mx-auto w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
            <svg className="h-7 w-7 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-lg font-semibold text-gray-800">All caught up!</p>
          <p className="text-gray-400 text-sm mt-1">No pending approvals right now.</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          {/* Mobile card list */}
          <div className="sm:hidden divide-y divide-gray-100">
            {vouchers.map((v) => (
              <div key={v.id} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Link to={`/director/vouchers/${v.id}`} className="text-sm font-semibold text-blue-600 truncate">{v.voucherNumber}</Link>
                  <Link to={`/director/vouchers/${v.id}`} className="btn-primary py-1 px-3 text-xs shrink-0">Review →</Link>
                </div>
                <p className="text-sm font-medium text-gray-900 truncate">{v.expenseTitle}</p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{v.employeeName} · {v.department}</span>
                  <span className="font-semibold text-gray-700">₹{parseFloat(v.amount).toLocaleString('en-IN')}</span>
                </div>
                <p className="text-xs text-gray-400">{new Date(v.updatedAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
          {/* Desktop table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead>
                <tr>
                  {['Voucher #', 'Employee', 'Department', 'Title', 'Amount', 'Submitted', 'Action'].map((h) => (
                    <th key={h} className="table-th">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {vouchers.map((v) => (
                  <tr key={v.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="table-td font-semibold text-blue-600">
                      <Link to={`/director/vouchers/${v.id}`} className="hover:underline">{v.voucherNumber}</Link>
                    </td>
                    <td className="table-td font-medium text-gray-900">{v.employeeName}</td>
                    <td className="table-td text-gray-500">{v.department}</td>
                    <td className="table-td max-w-[160px] truncate">{v.expenseTitle}</td>
                    <td className="table-td font-semibold text-gray-900">₹{parseFloat(v.amount).toLocaleString('en-IN')}</td>
                    <td className="table-td text-gray-500">{new Date(v.updatedAt).toLocaleDateString()}</td>
                    <td className="table-td">
                      <Link to={`/director/vouchers/${v.id}`} className="btn-primary py-1.5 px-3 text-xs">
                        Review →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
