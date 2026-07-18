import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import api from '../../services/api'
import LoadingSpinner from '../../components/LoadingSpinner'
import { toast } from 'react-toastify'

const CATEGORIES = ['Travel', 'Meals', 'Office Supplies', 'Entertainment', 'Medical', 'Other']

export default function EditVoucher() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  useEffect(() => {
    api
      .get(`/vouchers/${id}`)
      .then((res) => {
        const v = res.data.voucher
        if (v.status !== 'draft') {
          toast.error('Only draft vouchers can be edited')
          navigate(`/employee/vouchers/${id}`)
          return
        }
        reset({
          voucherDate: v.voucherDate,
          expenseDate: v.expenseDate,
          department: v.department,
          expenseTitle: v.expenseTitle,
          expenseCategory: v.expenseCategory,
          expenseDescription: v.expenseDescription || '',
          amount: v.amount,
        })
      })
      .catch(() => {
        toast.error('Voucher not found')
        navigate('/employee/vouchers')
      })
      .finally(() => setLoading(false))
  }, [id])

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      await api.put(`/vouchers/${id}`, data)
      toast.success('Voucher updated successfully!')
      navigate(`/employee/vouchers/${id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div>
      <div className="mb-6">
        <button onClick={() => navigate(-1)} className="text-sm text-gray-500 hover:text-gray-700 mb-2 block">← Back</button>
        <h1 className="text-2xl font-bold text-gray-900">Edit Voucher</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card max-w-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="form-label">Voucher Date</label>
            <input type="date" {...register('voucherDate')} className="form-input" />
          </div>
          <div>
            <label className="form-label">Expense Date *</label>
            <input type="date" {...register('expenseDate', { required: 'Required' })} className="form-input" />
            {errors.expenseDate && <p className="text-red-500 text-xs mt-1">{errors.expenseDate.message}</p>}
          </div>
          <div>
            <label className="form-label">Department *</label>
            <input type="text" {...register('department', { required: 'Required' })} className="form-input" />
            {errors.department && <p className="text-red-500 text-xs mt-1">{errors.department.message}</p>}
          </div>
          <div>
            <label className="form-label">Expense Category *</label>
            <select {...register('expenseCategory', { required: 'Required' })} className="form-input">
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors.expenseCategory && <p className="text-red-500 text-xs mt-1">{errors.expenseCategory.message}</p>}
          </div>
          <div className="md:col-span-2">
            <label className="form-label">Expense Title *</label>
            <input type="text" {...register('expenseTitle', { required: 'Required' })} className="form-input" />
            {errors.expenseTitle && <p className="text-red-500 text-xs mt-1">{errors.expenseTitle.message}</p>}
          </div>
          <div className="md:col-span-2">
            <label className="form-label">Description</label>
            <textarea {...register('expenseDescription')} rows={3} className="form-input" />
          </div>
          <div>
            <label className="form-label">Amount (₹) *</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              {...register('amount', { required: 'Required', min: { value: 0.01, message: 'Must be > 0' } })}
              className="form-input"
            />
            {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>}
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  )
}
