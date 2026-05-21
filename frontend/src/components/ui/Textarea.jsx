import * as React from 'react'

export const Textarea = React.forwardRef(({ className = '', ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      {...props}
      className={`border border-slate-200 rounded-lg px-4 py-3 text-base text-slate-800 placeholder:text-slate-300 outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent resize-y min-h-[100px] w-full transition ${className}`}
    />
  )
})

Textarea.displayName = 'Textarea'