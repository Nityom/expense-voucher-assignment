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
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Pending Approvals</h1>
        <span className="bg-yellow-100 text-yellow-800 text-sm font-medium px-3 py-1 rounded-full">
          {vouchers.length} pending
        </span>
      </div>

      <div className="card mb-4">
        <input
          type="text"
          placeholder="Search by voucher #, employee name, title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-input max-w-md"
        />
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : vouchers.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-green-600 font-semibold text-lg">All caught up!</p>
          <p className="text-gray-500 text-sm mt-1">No pending approvals.</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Voucher #', 'Employee', 'Department', 'Title', 'Amount', 'Submitted', 'Action'].map((h) => (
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
                    <td className="px-4 py-3 text-sm text-gray-500">{v.department}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 max-w-[160px] truncate">{v.expenseTitle}</td>
                    <td className="px-4 py-3 text-sm font-medium">₹{parseFloat(v.amount).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{new Date(v.updatedAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/director/vouchers/${v.id}`}
                        className="bg-blue-600 text-white text-xs px-3 py-1.5 rounded hover:bg-blue-700 transition-colors"
                      >
                        Review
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
