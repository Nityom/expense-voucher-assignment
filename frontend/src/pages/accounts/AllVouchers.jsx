import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatusBadge from '../../components/StatusBadge'
import { toast } from 'react-toastify'

const CATEGORIES = ['Travel', 'Meals', 'Office Supplies', 'Entertainment', 'Medical', 'Other']

const initFilters = {
  search: '', status: '', category: '', department: '',
  startDate: '', endDate: '', minAmount: '', maxAmount: '',
  page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'DESC',
}

export default function AccountsAllVouchers() {
  const [vouchers, setVouchers] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState(initFilters)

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

      {/* Advanced Filters */}
      <div className="card mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input type="text" placeholder="Search voucher #, employee, title..." value={filters.search} onChange={(e) => set('search', e.target.value)} className="form-input" />
          <select value={filters.status} onChange={(e) => set('status', e.target.value)} className="form-input">
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="submitted">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <select value={filters.category} onChange={(e) => set('category', e.target.value)} className="form-input">
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="text" placeholder="Department" value={filters.department} onChange={(e) => set('department', e.target.value)} className="form-input" />
          <div className="flex items-center gap-2">
            <input type="date" placeholder="From" value={filters.startDate} onChange={(e) => set('startDate', e.target.value)} className="form-input flex-1" />
          </div>
          <div className="flex items-center gap-2">
            <input type="date" placeholder="To" value={filters.endDate} onChange={(e) => set('endDate', e.target.value)} className="form-input flex-1" />
          </div>
          <input type="number" placeholder="Min Amount" value={filters.minAmount} onChange={(e) => set('minAmount', e.target.value)} className="form-input" />
          <input type="number" placeholder="Max Amount" value={filters.maxAmount} onChange={(e) => set('maxAmount', e.target.value)} className="form-input" />
        </div>
        <div className="mt-3 flex gap-3">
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
            <option value="expenseDate-DESC">Expense Date (Latest)</option>
          </select>
          <button onClick={() => setFilters(initFilters)} className="btn-secondary text-xs">Clear Filters</button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card p-0 overflow-hidden">
          {/* Mobile card list */}
          <div className="sm:hidden divide-y divide-gray-100">
            {vouchers.map((v) => (
              <div key={v.id} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Link to={`/accounts/vouchers/${v.id}`} className="text-sm font-semibold text-blue-600 truncate">{v.voucherNumber}</Link>
                  <StatusBadge status={v.status} />
                </div>
                <p className="text-sm text-gray-900 truncate">{v.expenseTitle}</p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{v.employeeName} · {v.department}</span>
                  <span className="font-semibold text-gray-700">₹{parseFloat(v.amount).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">{new Date(v.expenseDate).toLocaleDateString()}</span>
                  <Link to={`/accounts/vouchers/${v.id}`} className="text-xs font-medium text-blue-600">View →</Link>
                </div>
              </div>
            ))}
            {vouchers.length === 0 && <p className="py-12 text-center text-gray-500 text-sm">No vouchers found</p>}
          </div>
          {/* Desktop table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Voucher #', 'Employee', 'Department', 'Title', 'Amount', 'Status', 'Date', 'View'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {vouchers.map((v) => (
                  <tr key={v.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-blue-600">
                      <Link to={`/accounts/vouchers/${v.id}`}>{v.voucherNumber}</Link>
                    </td>
                    <td className="px-4 py-3 text-sm">{v.employeeName}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{v.department}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 max-w-[140px] truncate">{v.expenseTitle}</td>
                    <td className="px-4 py-3 text-sm font-medium">₹{parseFloat(v.amount).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3"><StatusBadge status={v.status} /></td>
                    <td className="px-4 py-3 text-sm text-gray-500">{new Date(v.expenseDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <Link to={`/accounts/vouchers/${v.id}`} className="text-blue-600 text-sm hover:underline">View</Link>
                    </td>
                  </tr>
                ))}
                {vouchers.length === 0 && (
                  <tr><td colSpan={8} className="py-12 text-center text-gray-500">No vouchers found</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {pagination.pages > 1 && (
            <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                {(filters.page - 1) * filters.limit + 1}–{Math.min(filters.page * filters.limit, pagination.total)} of {pagination.total}
              </p>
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
