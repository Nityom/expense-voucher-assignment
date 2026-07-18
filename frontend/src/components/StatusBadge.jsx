import React from 'react'

const config = {
  draft:     { label: 'Draft',            cls: 'bg-gray-100 text-gray-600 ring-gray-300',    dot: 'bg-gray-400' },
  submitted: { label: 'Pending',          cls: 'bg-amber-50 text-amber-700 ring-amber-200',  dot: 'bg-amber-400 animate-pulse' },
  approved:  { label: 'Approved',         cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
  rejected:  { label: 'Rejected',         cls: 'bg-red-50 text-red-600 ring-red-200',       dot: 'bg-red-400' },
}

export default function StatusBadge({ status }) {
  const { label, cls, dot } = config[status] || { label: status, cls: 'bg-gray-100 text-gray-600 ring-gray-200', dot: 'bg-gray-400' }
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ring-1 ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dot}`} />
      {label}
    </span>
  )
}
