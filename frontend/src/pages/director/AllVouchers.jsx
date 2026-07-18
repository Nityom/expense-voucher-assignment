import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatusBadge from '../../components/StatusBadge'
import { toast } from 'react-toastify'

const CATEGORIES = ['Travel', 'Meals', 'Office Supplies', 'Entertainment', 'Medical', 'Other']

export default function DirectorAllVouchers() {
  const [vouchers, setVouchers] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: '', status: '', category: '', page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'DESC',
  })

  const fetchVouchers = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([k, v]) => v !== '' && params.set(k, v))
      const res = await api.get(`/vouchers?${params}`)
      setVouchers(res.data.vouchers)
      setPagination(res.data.pagination)
    } catch {
      toast.error('Failed to load vouchers')
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { fetchVouchers() }, [fetchVouchers])

  const set = (key, value) => setFilters((f) => ({ ...f, [key]: value, page: 1 }))

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">All Vouchers</h1>

      <div className="card mb-4">
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search voucher #, employee, title..."
            value={filters.search}
            onChange={(e) => set('search', e.target.value)}
            className="form-input max-w-xs"
          />
          <select value={filters.status} onChange={(e) => set('status', e.target.value)} className="form-input max-w-[180px]">
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="submitted">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <select value={filters.category} onChange={(e) => set('category', e.target.value)} className="form-input max-w-[180px]">
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            value={`${filters.sortBy}-${filters.sortOrder}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split('-')
              setFilters((f) => ({ ...f, sortBy, sortOrder }))
            }}
            className="form-input max-w-[200px]"
          >
            <option value="createdAt-DESC">Newest First</option>
            <option value="createdAt-ASC">Oldest First</option>
            <option value="amount-DESC">Highest Amount</option>
            <option value="amount-ASC">Lowest Amount</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Voucher #', 'Employee', 'Title', 'Amount', 'Status', 'Date', 'View'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {vouchers.map((v) => (
                  <tr key={v.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-blue-600">
                      <Link to={`/director/vouchers/${v.id}`}>{v.voucherNumber}</Link>
                    </td>
                    <td className="px-4 py-3 text-sm">{v.employeeName}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 max-w-[150px] truncate">{v.expenseTitle}</td>
                    <td className="px-4 py-3 text-sm font-medium">₹{parseFloat(v.amount).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3"><StatusBadge status={v.status} /></td>
                    <td className="px-4 py-3 text-sm text-gray-500">{new Date(v.expenseDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <Link to={`/director/vouchers/${v.id}`} className="text-blue-600 text-sm hover:underline">View</Link>
                    </td>
                  </tr>
                ))}
                {vouchers.length === 0 && (
                  <tr><td colSpan={7} className="py-12 text-center text-gray-500">No vouchers found</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {pagination.pages > 1 && (
            <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
              <p className="text-sm text-gray-500">Total: {pagination.total}</p>
              <div className="flex gap-2 items-center">
                <button disabled={filters.page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))} className="btn-secondary text-xs disabled:opacity-40">Previous</button>
                <span className="text-sm text-gray-600">Page {filters.page} of {pagination.pages}</span>
                <button disabled={filters.page >= pagination.pages} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))} className="btn-secondary text-xs disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
