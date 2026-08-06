// RatingAnalytics — provider rating summary: average, total, star
// distribution and a monthly rating trend chart.

import { useMemo } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Star } from 'lucide-react'
import Card from '../common/Card'
import StarRating from './StarRating'

const STAR_COLORS = ['#f43f5e', '#f97316', '#f59e0b', '#84cc16', '#22c55e']

const monthLabel = (date) =>
  date.toLocaleDateString(undefined, { month: 'short', year: '2-digit' })

const RatingAnalytics = ({ reviews = [] }) => {
  const stats = useMemo(() => {
    const list = Array.isArray(reviews) ? reviews : []
    const total = list.length
    const sum = list.reduce((acc, r) => acc + (Number(r.rating) || 0), 0)
    const average = total ? sum / total : 0

    const distribution = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: list.filter((r) => Math.round(Number(r.rating) || 0) === star).length,
    }))

    const now = new Date()
    const buckets = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
      return { key: `${d.getFullYear()}-${d.getMonth()}`, label: monthLabel(d), total: 0, sum: 0 }
    })
    list.forEach((r) => {
      const date = r.createdAt?.toDate ? r.createdAt.toDate() : new Date(r.createdAt ?? 0)
      const key = `${date.getFullYear()}-${date.getMonth()}`
      const bucket = buckets.find((b) => b.key === key)
      if (bucket) {
        bucket.total += 1
        bucket.sum += Number(r.rating) || 0
      }
    })
    const trend = buckets.map((b) => ({ month: b.label, rating: b.total ? b.sum / b.total : null }))

    return { total, average, distribution, trend }
  }, [reviews])

  const maxCount = Math.max(...stats.distribution.map((d) => d.count), 1)

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {/* Average + total */}
      <Card className="flex flex-col items-center justify-center gap-2 p-6 text-center">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Average rating</p>
        <p className="text-5xl font-bold text-slate-900 dark:text-white">
          {stats.average ? stats.average.toFixed(1) : '—'}
        </p>
        <StarRating value={stats.average} size="md" />
        <p className="text-sm text-slate-400">{stats.total} review{stats.total === 1 ? '' : 's'}</p>
      </Card>

      {/* Distribution */}
      <Card className="p-6">
        <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
          Rating distribution
        </h3>
        <div className="space-y-2.5">
          {stats.distribution.map(({ star, count }) => (
            <div key={star} className="flex items-center gap-3">
              <span className="flex w-6 items-center justify-end gap-1 text-xs font-medium text-slate-500">
                {star} <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              </span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${(count / maxCount) * 100}%`, backgroundColor: STAR_COLORS[star - 1] }}
                />
              </div>
              <span className="w-8 text-right text-xs text-slate-400">{count}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Monthly trend */}
      <Card className="p-6">
        <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">
          Monthly rating trend
        </h3>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.trend} margin={{ top: 5, right: 5, left: -22, bottom: 0 }}>
              <defs>
                <linearGradient id="ratingGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="rating"
                stroke="#f59e0b"
                strokeWidth={2}
                fill="url(#ratingGradient)"
                connectNulls
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}

export default RatingAnalytics
