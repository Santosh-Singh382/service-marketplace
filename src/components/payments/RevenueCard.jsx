// RevenueCard — compact KPI tile for the earnings dashboard. Thin wrapper over
// the admin StatsCard so earnings stats share one consistent look.

import { motion } from 'framer-motion'
import Card from '../common/Card'
import { cn } from '../../utils'

const ACCENTS = {
  brand: 'bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300',
  emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300',
  amber: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300',
  rose: 'bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300',
  sky: 'bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-300',
  indigo: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300',
  violet: 'bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300',
}

/**
 * @param {{
 *   icon: React.ComponentType,
 *   label: string,
 *   value: React.ReactNode,
 *   hint?: string,
 *   accent?: keyof typeof ACCENTS,
 *   loading?: boolean,
 *   index?: number,
 * }} props
 */
const RevenueCard = ({ icon: Icon, label, value, hint, accent = 'emerald', loading = false, index = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: (index ?? 0) * 0.05, duration: 0.4 }}
      className="h-full"
    >
      <Card className="flex h-full flex-col gap-3 transition hover:shadow-soft">
        <div className="flex items-center justify-between gap-2">
          <span className={cn('inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', ACCENTS[accent] ?? ACCENTS.emerald)}>
            <Icon className="h-5 w-5" />
          </span>
          {hint && <span className="truncate text-xs font-medium text-slate-400 dark:text-slate-500">{hint}</span>}
        </div>
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
          {loading ? (
            <div className="mt-1 h-8 w-16 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
          ) : (
            <p className="mt-0.5 truncate text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
          )}
        </div>
      </Card>
    </motion.div>
  )
}

export default RevenueCard
