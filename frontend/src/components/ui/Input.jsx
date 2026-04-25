import * as React from 'react'

export function Input({ className = '', ...props }) {
  return (
    <input
      {...props}
      className={`w-full border border-gray-300 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition ${className}`}
    />
  )
}
