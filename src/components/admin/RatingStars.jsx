// RatingStars — compact star display for ratings (reviews, services, providers).

import { Star } from 'lucide-react'
import { cn } from '../../utils'

/**
 * @param {{ value?: number, size?: 'sm'|'md', className?: string }} props
 */
const RatingStars = ({ value = 0, size = 'sm', className = '' }) => {
  const rating = Math.max(0, Math.min(5, Number(value) || 0))
  const starClass = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'

  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            starClass,
            rating >= star
              ? 'fill-amber-400 text-amber-400'
              : 'fill-slate-200 text-slate-200 dark:fill-slate-700 dark:text-slate-700'
          )}
        />
      ))}
    </span>
  )
}

export default RatingStars
