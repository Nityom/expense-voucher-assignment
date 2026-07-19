import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatusBadge from '../../components/StatusBadge'
import { toast } from 'react-toastify'

export default function AccountsVoucherDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [voucher, setVoucher] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get(`/vouchers/${id}`)
      .then((res) => setVoucher(res.data.voucher))
      .catch(() => {
        toast.error('Voucher not found')
        navigate('/accounts/vouchers')
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <LoadingSpinner />
  if (!voucher) return null

  const fmt = (n) => `₹${parseFloat(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

  return (
    <div className="space-y-5">
      <div>
        <button onClick={() => navigate(-1)} className="btn-back mb-3">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
          Back
        </button>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="page-title">{voucher.voucherNumber}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={voucher.status} />
            <button
              onClick={() => window.print()}
              className="btn-secondary"
            >
              Print / Download
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="text-base font-semibold mb-4">Expense Details</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><dt className="text-xs text-gray-500 uppercase">Voucher Number</dt><dd className="font-medium mt-0.5">{voucher.voucherNumber}</dd></div>
              <div><dt className="text-xs text-gray-500 uppercase">Voucher Date</dt><dd className="font-medium mt-0.5">{new Date(voucher.voucherDate).toLocaleDateString()}</dd></div>
              <div><dt className="text-xs text-gray-500 uppercase">Expense Date</dt><dd className="font-medium mt-0.5">{new Date(voucher.expenseDate).toLocaleDateString()}</dd></div>
              <div><dt className="text-xs text-gray-500 uppercase">Department</dt><dd className="font-medium mt-0.5">{voucher.department}</dd></div>
              <div><dt className="text-xs text-gray-500 uppercase">Category</dt><dd className="font-medium mt-0.5">{voucher.expenseCategory}</dd></div>
              <div><dt className="text-xs text-gray-500 uppercase">Amount</dt><dd className="font-bold text-xl text-blue-600 mt-0.5">{fmt(voucher.amount)}</dd></div>
              <div className="sm:col-span-2"><dt className="text-xs text-gray-500 uppercase">Expense Title</dt><dd className="font-medium mt-0.5">{voucher.expenseTitle}</dd></div>
              {voucher.expenseDescription && (
                <div className="sm:col-span-2"><dt className="text-xs text-gray-500 uppercase">Description</dt><dd className="text-gray-700 mt-0.5">{voucher.expenseDescription}</dd></div>
              )}
            </dl>
          </div>

          <div className="card">
            <h2 className="text-base font-semibold mb-4">Employee Information</h2>
            <dl className="grid grid-cols-2 gap-4">
              <div><dt className="text-xs text-gray-500 uppercase">Name</dt><dd className="font-medium mt-0.5">{voucher.employeeName}</dd></div>
              {voucher.employeeUserIdRef && <div><dt className="text-xs text-gray-500 uppercase">Employee ID</dt><dd className="mt-0.5">{voucher.employeeUserIdRef}</dd></div>}
              {voucher.employee?.department && <div><dt className="text-xs text-gray-500 uppercase">Department</dt><dd className="mt-0.5">{voucher.employee.department}</dd></div>}
              {voucher.employee?.email && <div><dt className="text-xs text-gray-500 uppercase">Email</dt><dd className="mt-0.5">{voucher.employee.email}</dd></div>}
            </dl>
          </div>

          {(voucher.status === 'approved' || voucher.status === 'rejected') && (
            <div className="card">
              <h2 className="text-base font-semibold mb-4">Approval Information</h2>
              <dl className="grid grid-cols-2 gap-4">
                <div><dt className="text-xs text-gray-500 uppercase">Status</dt><dd className="mt-0.5"><StatusBadge status={voucher.status} /></dd></div>
                {voucher.director && <div><dt className="text-xs text-gray-500 uppercase">Director</dt><dd className="font-medium mt-0.5">{voucher.director.name}</dd></div>}
                {voucher.approvalDate && <div><dt className="text-xs text-gray-500 uppercase">Approval Date</dt><dd className="mt-0.5">{new Date(voucher.approvalDate).toLocaleDateString()}</dd></div>}
              </dl>
              {voucher.rejectionReason && (
                <div className="mt-4 bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-xs font-semibold text-red-700 uppercase">Rejection Reason</p>
                  <p className="text-sm text-red-600 mt-1">{voucher.rejectionReason}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right */}
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-base font-semibold mb-4">Signatures</h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-500 uppercase mb-2">Employee Signature</p>
                {voucher.employeeSignatureUrl ? (
                  <img src={voucher.employeeSignatureUrl} alt="Employee Signature" className="h-20 w-full object-contain border border-gray-200 rounded p-2 bg-white" />
                ) : (
                  <p className="text-sm text-gray-400 italic">Not uploaded</p>
                )}
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase mb-2">Director Signature</p>
                {voucher.directorSignatureUrl ? (
                  <img src={voucher.directorSignatureUrl} alt="Director Signature" className="h-20 w-full object-contain border border-gray-200 rounded p-2 bg-white" />
                ) : (
                  <p className="text-sm text-gray-400 italic">Not uploaded</p>
                )}
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-base font-semibold mb-3">Audit Trail</h2>
            <div className="text-xs text-gray-400 space-y-1">
              <p>Created: {new Date(voucher.createdAt).toLocaleString()}</p>
              <p>Updated: {new Date(voucher.updatedAt).toLocaleString()}</p>
              {voucher.approvalDate && <p>Approved: {new Date(voucher.approvalDate).toLocaleString()}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
