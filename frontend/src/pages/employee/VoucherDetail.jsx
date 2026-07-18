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
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <button onClick={() => navigate(-1)} className="text-sm text-gray-500 hover:text-gray-700 mb-2 block">← Back</button>
          <h1 className="text-2xl font-bold text-gray-900">{voucher.voucherNumber}</h1>
        </div>
        <StatusBadge status={voucher.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left – Details */}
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
              {voucher.employeeUserIdRef && <div><dt className="text-xs text-gray-500 uppercase">Employee ID</dt><dd className="font-medium mt-0.5">{voucher.employeeUserIdRef}</dd></div>}
            </dl>
          </div>

          {voucher.status === 'rejected' && voucher.rejectionReason && (
            <div className="card border-red-200 bg-red-50">
              <h2 className="text-base font-semibold text-red-700 mb-2">Rejection Reason</h2>
              <p className="text-red-600">{voucher.rejectionReason}</p>
            </div>
          )}

          {voucher.status === 'approved' && (
            <div className="card border-green-200 bg-green-50">
              <h2 className="text-base font-semibold text-green-700 mb-2">Approved</h2>
              {voucher.approvalDate && <p className="text-sm text-green-600">Approved on {new Date(voucher.approvalDate).toLocaleDateString()}</p>}
              {voucher.director && <p className="text-sm text-green-600">By: {voucher.director.name}</p>}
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
            <h2 className="text-base font-semibold mb-3">Actions</h2>
            {voucher.status === 'draft' && (
              <div className="space-y-2">
                <button
                  onClick={handleSubmit}
                  disabled={submitting || !voucher.employeeSignatureUrl}
                  className="btn-primary w-full disabled:opacity-50"
                  title={!voucher.employeeSignatureUrl ? 'Upload signature first' : ''}
                >
                  {submitting ? 'Submitting…' : 'Submit for Approval'}
                </button>
                {!voucher.employeeSignatureUrl && (
                  <p className="text-xs text-amber-600 text-center">Upload your signature before submitting.</p>
                )}
                <Link to={`/employee/vouchers/${voucher.id}/edit`} className="btn-secondary w-full text-center block">
                  Edit Voucher
                </Link>
              </div>
            )}
            <div className="mt-3 text-xs text-gray-400 space-y-0.5">
              <p>Created: {new Date(voucher.createdAt).toLocaleString()}</p>
              <p>Updated: {new Date(voucher.updatedAt).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
