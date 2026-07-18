import React from 'react'

const config = {
  draft:     { label: 'Draft',            cls: 'bg-gray-100 text-gray-700' },
  submitted: { label: 'Pending Approval', cls: 'bg-yellow-100 text-yellow-800' },
  approved:  { label: 'Approved',         cls: 'bg-green-100 text-green-800' },
  rejected:  { label: 'Rejected',         cls: 'bg-red-100 text-red-800' },
}

export default function StatusBadge({ status }) {
  const { label, cls } = config[status] || { label: status, cls: 'bg-gray-100 text-gray-700' }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {label}
    </span>
  )
}
