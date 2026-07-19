import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatusBadge from '../../components/StatusBadge'
import { toast } from 'react-toastify'

export default function EmployeeVoucherDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [voucher, setVoucher] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [uploadingSig, setUploadingSig] = useState(false)
  const sigRef = useRef()

  const fetchVoucher = async () => {
    try {
      const res = await api.get(`/vouchers/${id}`)
      setVoucher(res.data.voucher)
    } catch {
      toast.error('Voucher not found')
      navigate('/employee/vouchers')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchVoucher() }, [id])

  const handleSigUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const formData = new FormData()
    formData.append('signature', file)
    setUploadingSig(true)
    try {
      await api.post(`/vouchers/${id}/employee-signature`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      toast.success('Signature uploaded!')
      fetchVoucher()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed')
    } finally {
      setUploadingSig(false)
    }
  }

  const handleSubmit = async () => {
    if (!window.confirm('Submit this voucher for approval? You cannot edit it after submission.')) return
    setSubmitting(true)
    try {
      await api.post(`/vouchers/${id}/submit`)
      toast.success('Voucher submitted for approval!')
      fetchVoucher()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingSpinner />
  if (!voucher) return null

  const fmt = (n) => `₹${parseFloat(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div>
        <button onClick={() => navigate(-1)} className="btn-back mb-3">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
          Back to My Vouchers
        </button>
        <div className="flex items-center gap-3">
          <h1 className="page-title">{voucher.voucherNumber}</h1>
          <StatusBadge status={voucher.status} />
        </div>
        <p className="text-sm text-gray-500 mt-1">{voucher.expenseTitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left – Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Expense Details</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
              <div className="bg-gray-50 rounded-lg px-3 py-2.5">
                <dt className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Voucher Number</dt>
                <dd className="font-semibold text-gray-800 mt-0.5 text-sm">{voucher.voucherNumber}</dd>
              </div>
              <div className="bg-gray-50 rounded-lg px-3 py-2.5">
                <dt className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Voucher Date</dt>
                <dd className="font-semibold text-gray-800 mt-0.5 text-sm">{new Date(voucher.voucherDate).toLocaleDateString()}</dd>
              </div>
              <div className="bg-gray-50 rounded-lg px-3 py-2.5">
                <dt className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Expense Date</dt>
                <dd className="font-semibold text-gray-800 mt-0.5 text-sm">{new Date(voucher.expenseDate).toLocaleDateString()}</dd>
              </div>
              <div className="bg-gray-50 rounded-lg px-3 py-2.5">
                <dt className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Department</dt>
                <dd className="font-semibold text-gray-800 mt-0.5 text-sm">{voucher.department}</dd>
              </div>
              <div className="bg-gray-50 rounded-lg px-3 py-2.5">
                <dt className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Category</dt>
                <dd className="font-semibold text-gray-800 mt-0.5 text-sm">{voucher.expenseCategory}</dd>
              </div>
              <div className="bg-blue-50 rounded-lg px-3 py-2.5">
                <dt className="text-[10px] font-semibold text-blue-400 uppercase tracking-widest">Amount</dt>
                <dd className="font-bold text-2xl text-blue-600 mt-0.5">{fmt(voucher.amount)}</dd>
              </div>
              <div className="bg-gray-50 rounded-lg px-3 py-2.5 sm:col-span-2">
                <dt className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Expense Title</dt>
                <dd className="font-semibold text-gray-800 mt-0.5 text-sm">{voucher.expenseTitle}</dd>
              </div>
              {voucher.expenseDescription && (
                <div className="bg-gray-50 rounded-lg px-3 py-2.5 sm:col-span-2">
                  <dt className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Description</dt>
                  <dd className="text-gray-700 mt-1 text-sm leading-relaxed">{voucher.expenseDescription}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="card">
            <h2 className="text-base font-semibold mb-4">Employee Information</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><dt className="text-xs text-gray-500 uppercase">Name</dt><dd className="font-medium mt-0.5">{voucher.employeeName}</dd></div>
              {voucher.employeeUserIdRef && <div><dt className="text-xs text-gray-500 uppercase">Employee ID</dt><dd className="font-medium mt-0.5">{voucher.employeeUserIdRef}</dd></div>}
            </dl>
          </div>

          {voucher.status === 'rejected' && voucher.rejectionReason && (
            <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                <svg className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-red-700">Voucher Rejected</p>
                <p className="text-sm text-red-600 mt-1">{voucher.rejectionReason}</p>
              </div>
            </div>
          )}

          {voucher.status === 'approved' && (
            <div className="flex gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
                <svg className="h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-emerald-700">Voucher Approved</p>
                {voucher.approvalDate && <p className="text-sm text-emerald-600 mt-0.5">On {new Date(voucher.approvalDate).toLocaleDateString()}{voucher.director ? ` by ${voucher.director.name}` : ''}</p>}
              </div>
            </div>
          )}
        </div>

        {/* Right – Signatures & Actions */}
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-base font-semibold mb-3">Employee Signature</h2>
            {voucher.employeeSignatureUrl ? (
              <div>
                <img src={voucher.employeeSignatureUrl} alt="Employee Signature" className="h-24 w-full object-contain border border-gray-200 rounded p-2 bg-white" />
                {voucher.status === 'draft' && (
                  <button onClick={() => sigRef.current.click()} disabled={uploadingSig} className="btn-secondary w-full mt-2 text-xs">
                    {uploadingSig ? 'Uploading…' : 'Change Signature'}
                  </button>
                )}
              </div>
            ) : voucher.status === 'draft' ? (
              <div>
                <p className="text-sm text-gray-500 mb-2">Upload your signature to submit this voucher.</p>
                <button onClick={() => sigRef.current.click()} disabled={uploadingSig} className="btn-primary w-full text-sm">
                  {uploadingSig ? 'Uploading…' : 'Upload Signature'}
                </button>
              </div>
            ) : (
              <p className="text-sm text-red-500">No signature uploaded</p>
            )}
            <input type="file" ref={sigRef} onChange={handleSigUpload} accept="image/*" className="hidden" />
          </div>

          {voucher.directorSignatureUrl && (
            <div className="card">
              <h2 className="text-base font-semibold mb-3">Director Signature</h2>
              <img src={voucher.directorSignatureUrl} alt="Director Signature" className="h-24 w-full object-contain border border-gray-200 rounded p-2 bg-white" />
            </div>
          )}

          <div className="card">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Actions</h2>
            {voucher.status === 'draft' ? (
              <div className="space-y-2">
                <button
                  onClick={handleSubmit}
                  disabled={submitting || !voucher.employeeSignatureUrl}
                  className="btn-primary w-full"
                  title={!voucher.employeeSignatureUrl ? 'Upload signature first' : ''}
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                  {submitting ? 'Submitting…' : 'Submit for Approval'}
                </button>
                {!voucher.employeeSignatureUrl && (
                  <div className="flex items-center gap-1.5 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    <svg className="h-3.5 w-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    Upload your signature before submitting.
                  </div>
                )}
                <Link to={`/employee/vouchers/${voucher.id}/edit`} className="btn-secondary w-full text-center">
                  Edit Voucher
                </Link>
              </div>
            ) : (
              <p className="text-sm text-gray-400">No actions available for this voucher.</p>
            )}
            <div className="mt-4 pt-4 border-t border-gray-100 text-[11px] text-gray-400 space-y-1">
              <p>Created: {new Date(voucher.createdAt).toLocaleString()}</p>
              <p>Updated: {new Date(voucher.updatedAt).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
