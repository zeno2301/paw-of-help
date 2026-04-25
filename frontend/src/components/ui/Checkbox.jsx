import * as React from 'react'
import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import { Check } from 'lucide-react'

export function Checkbox({ checked, onCheckedChange, id }) {
  return (
    <CheckboxPrimitive.Root
      id={id}
      checked={checked}
      onCheckedChange={onCheckedChange}
      className="h-4 w-4 shrink-0 rounded-[4px] border-2 border-slate-800 bg-slate-800 transition-colors focus:outline-none data-[state=checked]:bg-violet-600 data-[state=checked]:border-violet-600"
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center">
        <Check className="h-3 w-3 text-white stroke-[3]" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
