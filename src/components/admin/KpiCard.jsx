// KpiCard — enterprise KPI tile: animated count-up value, period-over-period
// trend badge and a hover tooltip. Shows a skeleton while analytics load.

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Info, TrendingDown, TrendingUp } from 'lucide-react'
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
  cyan: 'bg-cyan-100 text-cyan-600 dark:bg-cyan-900/40 dark:text-cyan-300',
}

/** Animate a number from its previous value to the new target. */
const useCountUp = (target, duration = 700) => {
  const [display, setDisplay] = useState(0)
  const prevRef = useRef(0)

  useEffect(() => {
    const from = prevRef.current
    const decimals = Number(target) % 1 === 0 ? 0 : Math.min(2, (String(target).split('.')[1] || '').length)
    const start = performance.now()
    let raf
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Number((from + (target - from) * eased).toFixed(decimals)))
      if (progress < 1) {
        raf = requestAnimationFrame(tick)
      } else {
        prevRef.current = target
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])

  return display
}

const TrendBadge = ({ trend, loading }) => {
  if (loading || trend == null) return null
  const up = trend >= 0
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold',
        up
          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300'
          : 'bg-rose-50 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300'
      )}
      title={`${up ? '+' : ''}${trend}% vs previous 30 days`}
    >
      {up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
      {up ? '+' : ''}
      {trend}%
    </span>
  )
}

/**
 * @param {{
 *   icon: React.ComponentType,
 *   label: string,
 *   value: number,
 *   format?: (value: number) => string,
 *   trend?: number | null,
 *   tooltip?: string,
 *   hint?: string,
 *   accent?: keyof typeof ACCENTS,
 *   loading?: boolean,
 *   index?: number,
 *   to?: string,
 * }} props
 */
const KpiCard = ({
  icon: Icon,
  label,
  value = 0,
  format = (v) => new Intl.NumberFormat('en-US').format(v),
  trend = null,
  tooltip,
  hint,
  accent = 'brand',
  loading = false,
  index = 0,
  to,
}) => {
  const animated = useCountUp(Number(value) || 0)

  const body = (
    <Card className="group relative flex h-full flex-col gap-3 overflow-visible transition hover:shadow-soft">
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
            ACCENTS[accent] ?? ACCENTS.brand
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
        {tooltip ? (
          <span className="relative inline-flex text-slate-300 transition group-hover:text-slate-500 dark:text-slate-600 dark:group-hover:text-slate-400">
            <Info className="h-4 w-4" />
            <span className="pointer-events-none absolute right-0 top-6 z-10 w-52 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-normal text-slate-600 opacity-0 shadow-lg transition group-hover:opacity-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              {tooltip}
            </span>
          </span>
        ) : (
          <TrendBadge trend={trend} loading={loading} />
        )}
      </div>

      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        {loading ? (
          <div className="mt-1 h-8 w-20 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
        ) : (
          <p className="mt-0.5 truncate text-2xl font-bold text-slate-900 dark:text-white">
            {format(animated)}
          </p>
        )}
        {hint && !loading && <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{hint}</p>}
        {!tooltip && trend != null && !loading && (
          <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">vs previous 30 days</p>
        )}
      </div>
    </Card>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: (index ?? 0) * 0.05, duration: 0.4 }}
      className="h-full"
    >
      {to ? (
        <Link to={to} className="block h-full">
          {body}
        </Link>
      ) : (
        body
      )}
    </motion.div>
  )
}

export default KpiCard
