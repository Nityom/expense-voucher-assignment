import React, { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatusBadge from '../../components/StatusBadge'
import { toast } from 'react-toastify'

export default function MyVouchers() {
  const [vouchers, setVouchers] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ search: '', status: '', page: 1, limit: 10 })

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

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this draft voucher? This cannot be undone.')) return
    try {
      await api.delete(`/vouchers/${id}`)
      toast.success('Voucher deleted')
      fetchVouchers()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete')
    }
  }

  const set = (key, value) => setFilters((f) => ({ ...f, [key]: value, page: 1 }))

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Vouchers</h1>
        <Link to="/employee/vouchers/create" className="btn-primary shrink-0">+ New Voucher</Link>
      </div>

      <div className="card mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Search by title, voucher #..."
            value={filters.search}
            onChange={(e) => set('search', e.target.value)}
            className="form-input"
          />
          <select
            value={filters.status}
            onChange={(e) => set('status', e.target.value)}
            className="form-input sm:max-w-[180px]"
          >
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="submitted">Pending Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : vouchers.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-gray-500 text-lg">No vouchers found</p>
          <Link to="/employee/vouchers/create" className="btn-primary mt-4 inline-block">
            Create Your First Voucher
          </Link>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          {/* Mobile card list */}
          <div className="sm:hidden divide-y divide-gray-100">
            {vouchers.map((v) => (
              <div key={v.id} className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Link to={`/employee/vouchers/${v.id}`} className="text-sm font-semibold text-blue-600 truncate">{v.voucherNumber}</Link>
                  <StatusBadge status={v.status} />
                </div>
                <p className="text-sm font-medium text-gray-900 truncate">{v.expenseTitle}</p>
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{v.expenseCategory}</span>
                  <span className="font-semibold text-gray-700">₹{parseFloat(v.amount).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">{new Date(v.expenseDate).toLocaleDateString()}</span>
                  <div className="flex gap-3 text-xs">
                    <Link to={`/employee/vouchers/${v.id}`} className="text-blue-600 font-medium">View</Link>
                    {v.status === 'draft' && (
                      <>
                        <Link to={`/employee/vouchers/${v.id}/edit`} className="text-gray-600 font-medium">Edit</Link>
                        <button onClick={() => handleDelete(v.id)} className="text-red-500 font-medium">Delete</button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          {/* Desktop table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Voucher #', 'Title', 'Category', 'Amount', 'Status', 'Expense Date', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {vouchers.map((v) => (
                  <tr key={v.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-blue-600">
                      <Link to={`/employee/vouchers/${v.id}`}>{v.voucherNumber}</Link>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 max-w-[160px] truncate">{v.expenseTitle}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{v.expenseCategory}</td>
                    <td className="px-4 py-3 text-sm font-medium">₹{parseFloat(v.amount).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3"><StatusBadge status={v.status} /></td>
                    <td className="px-4 py-3 text-sm text-gray-500">{new Date(v.expenseDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm space-x-3">
                      <Link to={`/employee/vouchers/${v.id}`} className="text-blue-600 hover:underline">View</Link>
                      {v.status === 'draft' && (
                        <>
                          <Link to={`/employee/vouchers/${v.id}/edit`} className="text-gray-600 hover:underline">Edit</Link>
                          <button onClick={() => handleDelete(v.id)} className="text-red-500 hover:underline">Delete</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                {(filters.page - 1) * filters.limit + 1}–{Math.min(filters.page * filters.limit, pagination.total)} of {pagination.total}
              </p>
              <div className="flex gap-2">
                <button
                  disabled={filters.page <= 1}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                  className="btn-secondary text-xs disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  disabled={filters.page >= pagination.pages}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                  className="btn-secondary text-xs disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
