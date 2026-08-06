// Spinner — small, reusable loading indicator.

import { Loader2 } from 'lucide-react'
import { cn } from '../../utils'

const sizeMap = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-10 w-10',
}

const Spinner = ({ size = 'md', className = '', label = 'Loading…' }) => {
  return (
    <span
      role="status"
      aria-live="polite"
      className={cn('inline-flex items-center gap-2', className)}
    >
      <Loader2 className={cn('animate-spin text-brand-600', sizeMap[size])} />
      {label && <span className="text-sm text-slate-500">{label}</span>}
    </span>
  )
}

export default Spinner
