import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import api from '../../services/api'
import { toast } from 'react-toastify'

const CATEGORIES = ['Travel', 'Meals', 'Office Supplies', 'Entertainment', 'Medical', 'Other']

export default function CreateVoucher() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { voucherDate: new Date().toISOString().split('T')[0] },
  })

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const res = await api.post('/vouchers', data)
      toast.success('Voucher saved as draft!')
      navigate(`/employee/vouchers/${res.data.voucher.id}`)
    } catch (err) {
      const errs = err.response?.data?.errors
      if (errs) {
        errs.forEach((e) => toast.error(e.msg))
      } else {
        toast.error(err.response?.data?.message || 'Failed to create voucher')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5 max-w-2xl w-full">
      <div>
        <button onClick={() => navigate(-1)} className="btn-back mb-3">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
          Back
        </button>
        <h1 className="page-title">Create New Voucher</h1>
        <p className="text-sm text-gray-500 mt-1">Fill in the details below. The voucher will be saved as a draft.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="form-label">Voucher Date</label>
            <input type="date" {...register('voucherDate')} className="form-input" />
          </div>

          <div>
            <label className="form-label">Expense Date <span className="text-red-500">*</span></label>
            <input
              type="date"
              {...register('expenseDate', { required: 'Expense date is required' })}
              className="form-input"
            />
            {errors.expenseDate && <p className="text-red-500 text-xs mt-1">{errors.expenseDate.message}</p>}
          </div>

          <div>
            <label className="form-label">Department <span className="text-red-500">*</span></label>
            <input
              type="text"
              {...register('department', { required: 'Department is required' })}
              placeholder="e.g. Engineering, HR, Marketing"
              className="form-input"
            />
            {errors.department && <p className="text-red-500 text-xs mt-1">{errors.department.message}</p>}
          </div>

          <div>
            <label className="form-label">Expense Category <span className="text-red-500">*</span></label>
            <select
              {...register('expenseCategory', { required: 'Category is required' })}
              className="form-input"
            >
              <option value="">Select a category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.expenseCategory && <p className="text-red-500 text-xs mt-1">{errors.expenseCategory.message}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="form-label">Expense Title <span className="text-red-500">*</span></label>
            <input
              type="text"
              {...register('expenseTitle', { required: 'Expense title is required' })}
              placeholder="Brief title for this expense"
              className="form-input"
            />
            {errors.expenseTitle && <p className="text-red-500 text-xs mt-1">{errors.expenseTitle.message}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="form-label">Expense Description</label>
            <textarea
              {...register('expenseDescription')}
              rows={3}
              placeholder="Optional: Describe the expense in detail"
              className="form-input"
            />
          </div>

          <div>
            <label className="form-label">Amount (₹) <span className="text-red-500">*</span></label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              {...register('amount', {
                required: 'Amount is required',
                min: { value: 0.01, message: 'Amount must be greater than zero' },
              })}
              placeholder="0.00"
              className="form-input"
            />
            {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2 border-t border-gray-100">
          <button type="submit" disabled={loading} className="btn-primary">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
            {loading ? 'Saving…' : 'Save as Draft'}
          </button>
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
