// StarRating — five-star control. Interactive when `onChange` is provided,
// read-only otherwise. Supports half-star display for averages.

import { Star } from 'lucide-react'
import { cn } from '../../utils'

const StarRating = ({
  value = 0,
  onChange = null,
  size = 'md',
  className = '',
  disabled = false,
}) => {
  const sizeClass = { sm: 'h-3.5 w-3.5', md: 'h-5 w-5', lg: 'h-7 w-7' }[size] ?? 'h-5 w-5'

  return (
    <div className={cn('inline-flex items-center gap-0.5', className)} role="radiogroup">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = value >= star
        const partial = !filled && value > star - 1 && value < star
        if (onChange) {
          return (
            <button
              key={star}
              type="button"
              disabled={disabled}
              onClick={() => onChange(star)}
              aria-label={`${star} star${star === 1 ? '' : 's'}`}
              className={cn('transition hover:scale-110', disabled && 'cursor-default')}
            >
              <Star
                className={cn(
                  sizeClass,
                  star <= Math.round(value)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-300 dark:text-slate-600'
                )}
              />
            </button>
          )
        }
        return (
          <span key={star} className="relative inline-flex">
            <Star className={cn(sizeClass, 'text-slate-300 dark:text-slate-600')} />
            {filled && (
              <Star className={cn(sizeClass, 'absolute inset-0 fill-amber-400 text-amber-400')} />
            )}
            {partial && (
              <span className="absolute inset-0 overflow-hidden" style={{ width: `${(value - (star - 1)) * 100}%` }}>
                <Star className={cn(sizeClass, 'fill-amber-400 text-amber-400')} />
              </span>
            )}
          </span>
        )
      })}
    </div>
  )
}

export default StarRating
