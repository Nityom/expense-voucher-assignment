import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import StatusBadge from '../../components/StatusBadge'
import { toast } from 'react-toastify'

export default function DirectorVoucherDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [voucher, setVoucher] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [directorSigUrl, setDirectorSigUrl] = useState(null)
  const [uploadingSig, setUploadingSig] = useState(false)
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const sigRef = useRef()

  const fetchVoucher = async () => {
    try {
      const res = await api.get(`/vouchers/${id}`)
      setVoucher(res.data.voucher)
      setDirectorSigUrl(res.data.voucher.directorSignatureUrl)
    } catch {
      toast.error('Voucher not found')
      navigate('/director/vouchers')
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
      const res = await api.post(`/vouchers/${id}/director-signature`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setDirectorSigUrl(res.data.signatureUrl)
      toast.success('Signature uploaded!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed')
    } finally {
      setUploadingSig(false)
    }
  }

  const handleApprove = async () => {
    if (!directorSigUrl) {
      toast.error('Please upload your signature before approving')
      return
    }
    if (!window.confirm('Approve this voucher?')) return
    setActionLoading(true)
    try {
      await api.post(`/vouchers/${id}/approve`, { directorSignatureUrl: directorSigUrl })
      toast.success('Voucher approved!')
      fetchVoucher()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Approval failed')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason')
      return
    }
    setActionLoading(true)
    try {
      await api.post(`/vouchers/${id}/reject`, { rejectionReason })
      toast.success('Voucher rejected')
      setShowRejectForm(false)
      setRejectionReason('')
      fetchVoucher()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Rejection failed')
    } finally {
      setActionLoading(false)
    }
  }

  if (loading) return <LoadingSpinner />
  if (!voucher) return null

  const canAct = voucher.status === 'submitted'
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
            {voucher.employeeSignatureUrl && (
              <div className="mt-4">
                <p className="text-xs text-gray-500 uppercase mb-2">Employee Signature</p>
                <img src={voucher.employeeSignatureUrl} alt="Employee Signature" className="h-20 object-contain border border-gray-200 rounded p-2 bg-white" />
              </div>
            )}
          </div>

          {voucher.status === 'rejected' && voucher.rejectionReason && (
            <div className="card border-red-200 bg-red-50">
              <h2 className="text-base font-semibold text-red-700 mb-2">Rejection Reason</h2>
              <p className="text-red-600">{voucher.rejectionReason}</p>
            </div>
          )}
        </div>

        {/* Right */}
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-base font-semibold mb-3">Your Signature</h2>
            {directorSigUrl ? (
              <div>
                <img src={directorSigUrl} alt="Director Signature" className="h-24 w-full object-contain border border-gray-200 rounded p-2 bg-white" />
                {canAct && (
                  <button onClick={() => sigRef.current.click()} disabled={uploadingSig} className="btn-secondary w-full mt-2 text-xs">
                    {uploadingSig ? 'Uploading…' : 'Change Signature'}
                  </button>
                )}
              </div>
            ) : canAct ? (
              <div>
                <p className="text-sm text-gray-500 mb-2">Upload your signature to approve.</p>
                <button onClick={() => sigRef.current.click()} disabled={uploadingSig} className="btn-primary w-full text-sm">
                  {uploadingSig ? 'Uploading…' : 'Upload Signature'}
                </button>
              </div>
            ) : (
              <p className="text-sm text-gray-400">No director signature</p>
            )}
            <input type="file" ref={sigRef} onChange={handleSigUpload} accept="image/*" className="hidden" />
          </div>

          {canAct && (
            <div className="card">
              <h2 className="text-base font-semibold mb-4">Decision</h2>
              <div className="space-y-3">
                <button
                  onClick={handleApprove}
                  disabled={actionLoading || !directorSigUrl}
                  className="btn-success w-full disabled:opacity-50"
                >
                  {actionLoading ? 'Processing…' : '✓ Approve Voucher'}
                </button>
                {!directorSigUrl && (
                  <p className="text-xs text-amber-600 text-center">Upload your signature to approve.</p>
                )}

                <button
                  onClick={() => setShowRejectForm((v) => !v)}
                  disabled={actionLoading}
                  className="btn-danger w-full"
                >
                  ✕ Reject Voucher
                </button>

                {showRejectForm && (
                  <div className="mt-2 space-y-2 border-t pt-3">
                    <label className="form-label text-red-600">Rejection Reason *</label>
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      rows={3}
                      placeholder="Explain why this voucher is being rejected…"
                      className="form-input border-red-300"
                    />
                    <div className="flex gap-2">
                      <button onClick={handleReject} disabled={actionLoading} className="btn-danger flex-1 text-sm">
                        {actionLoading ? 'Rejecting…' : 'Confirm Reject'}
                      </button>
                      <button
                        onClick={() => { setShowRejectForm(false); setRejectionReason('') }}
                        className="btn-secondary flex-1 text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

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
