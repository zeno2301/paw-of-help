import * as AvatarPrimitive from '@radix-ui/react-avatar'

export function Avatar({ children, className = '' }) {
  return (
    <AvatarPrimitive.Root className={`relative flex h-9 w-9 shrink-0 overflow-hidden rounded-full ${className}`}>
      {children}
    </AvatarPrimitive.Root>
  )
}

export function AvatarImage({ src, alt = '' }) {
  return <AvatarPrimitive.Image src={src} alt={alt} className="h-full w-full object-cover" />
}

export function AvatarFallback({ children }) {
  return (
    <AvatarPrimitive.Fallback className="flex h-full w-full items-center justify-center rounded-full bg-slate-200 text-slate-600 text-sm font-medium">
      {children}
    </AvatarPrimitive.Fallback>
  )
}
