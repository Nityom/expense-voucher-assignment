import React from 'react'

export default function LoadingSpinner({ fullScreen = false }) {
  const spinner = (
    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
  )

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        {spinner}
      </div>
    )
  }

  return <div className="flex items-center justify-center p-12">{spinner}</div>
}
