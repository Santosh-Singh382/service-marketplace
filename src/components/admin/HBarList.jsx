// HBarList — animated horizontal bar list for ranked breakdowns
// (services by category, top providers, most-booked services, etc.).

import { motion } from 'framer-motion'
import { cn } from '../../utils'

const PALETTE = [
  'bg-brand-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-sky-500',
  'bg-violet-500',
  'bg-teal-500',
  'bg-orange-500',
]

/**
 * @param {{
 *   data: { label: string, value: number, sub?: string }[],
 *   color?: (index: number) => string,
 *   max?: number,
 *   valueFormatter?: (value: number) => string,
 *   limit?: number,
 *   emptyMessage?: string,
 * }} props
 */
const HBarList = ({
  data = [],
  color,
  max,
  valueFormatter = (v) => String(v),
  limit,
  emptyMessage = 'No data available yet.',
}) => {
  const rows = limit ? data.slice(0, limit) : data
  const maxValue = max ?? Math.max(1, ...rows.map((d) => Number(d.value) || 0))

  if (rows.length === 0) {
    return <p className="py-6 text-center text-sm text-slate-400 dark:text-slate-500">{emptyMessage}</p>
  }

  return (
    <div className="space-y-3">
      {rows.map((row, index) => {
        const width = maxValue > 0 ? Math.max(4, ((Number(row.value) || 0) / maxValue) * 100) : 0
        return (
          <div key={row.label ?? index}>
            <div className="mb-1 flex items-center justify-between gap-3 text-sm">
              <span className="truncate font-medium text-slate-700 dark:text-slate-200">{row.label}</span>
              <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                {valueFormatter(Number(row.value) || 0)}
                {row.sub && <span className="ml-1 text-slate-400">· {row.sub}</span>}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${width}%` }}
                transition={{ duration: 0.6, delay: index * 0.06, ease: 'easeOut' }}
                className={cn('h-full rounded-full', (color ? color(index) : PALETTE[index % PALETTE.length]))}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default HBarList
