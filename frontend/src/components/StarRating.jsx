import { Star } from 'lucide-react'

export default function StarRating({ value = 0, max = 5 }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: max }).map((_, i) => (
          <Star
            key={i}
            size={18}
            className={i < Math.round(value) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200 fill-slate-200'}
          />
        ))}
      </div>
      <span className="text-sm font-medium text-slate-600">{value?.toFixed(1) ?? '—'}</span>
    </div>
  )
}
