// CouponInput — coupon code field used during checkout. Switches to an
// "applied" chip with the discount and a remove action once a code is active.

import { CheckCircle2, Tag, X } from 'lucide-react'
import Button from '../common/Button'
import { formatCurrency } from '../../utils'

/**
 * @param {{
 *   code?: string,
 *   onCodeChange?: (value: string) => void,
 *   applied?: object | null,
 *   discount?: number,
 *   error?: string,
 *   onApply?: (code: string) => void,
 *   onRemove?: () => void,
 *   disabled?: boolean,
 * }} props
 */
const CouponInput = ({
  code = '',
  onCodeChange,
  applied = null,
  discount = 0,
  error = '',
  onApply,
  onRemove,
  disabled = false,
}) => {
  if (applied) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 dark:border-emerald-800/60 dark:bg-emerald-950/30">
        <p className="flex min-w-0 items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span className="truncate font-mono">{applied.code}</span>
          <span className="shrink-0 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            −{formatCurrency(discount)} applied
          </span>
        </p>
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-600 transition hover:bg-emerald-100 disabled:opacity-50 dark:text-emerald-300 dark:hover:bg-emerald-900/40"
          aria-label="Remove coupon"
        >
          <X className="h-3.5 w-3.5" /> Remove
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input-field pl-9"
            value={code}
            onChange={(e) => onCodeChange?.(e.target.value.toUpperCase())}
            placeholder="Coupon code"
            disabled={disabled}
            aria-label="Coupon code"
          />
        </div>
        <Button
          variant="secondary"
          onClick={() => onApply?.(code)}
          disabled={disabled || !code.trim()}
          className="shrink-0"
        >
          Apply
        </Button>
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  )
}

export default CouponInput
