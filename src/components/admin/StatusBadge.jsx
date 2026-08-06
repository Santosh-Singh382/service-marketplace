// StatusBadge — colored pill for any status value. Used across the admin
// panel to keep status colours consistent for users, providers, services,
// bookings and verification states.

import { cn } from '../../utils'

const STATUS_TONES = {
  slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  emerald: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  amber: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  rose: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  sky: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  brand: 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300',
  indigo: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300',
}

/**
 * @param {{
 *   value: string,
 *   label?: string,
 *   tone?: keyof typeof STATUS_TONES,
 *   className?: string,
 * }} props
 */
const StatusBadge = ({ value, label, tone, className = '' }) => {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize',
        STATUS_TONES[tone] ?? STATUS_TONES.slate,
        className
      )}
    >
      {label ?? value ?? '—'}
    </span>
  )
}

export default StatusBadge
