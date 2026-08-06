// ProviderAnalyticsPage — revenue and booking performance analytics for a
// provider, computed client-side from their booking history.

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BarChart3, CircleDollarSign, PackageCheck, Receipt, Star } from 'lucide-react'
import DashboardCard from '../../components/DashboardCard'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../context/AuthContext'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { BOOKING_STATUS, COLLECTIONS } from '../../constants'
import { formatCurrency } from '../../utils'

const BOOKING_COLORS = {
  [BOOKING_STATUS.PENDING]: '#f59e0b',
  [BOOKING_STATUS.ACCEPTED]: '#0ea5e9',
  [BOOKING_STATUS.REJECTED]: '#f43f5e',
  [BOOKING_STATUS.COMPLETED]: '#22c55e',
  [BOOKING_STATUS.CANCELLED]: '#94a3b8',
}

const monthLabel = (date) => date.toLocaleDateString(undefined, { month: 'short', year: '2-digit' })

const ProviderAnalyticsPage = () => {
  const { profile } = useAuth()
  const uid = profile?.id

  const { docs: bookings, loading } = useRealtimeCollection({
    collection: COLLECTIONS.BOOKINGS,
    field: 'providerId',
    value: uid,
  })

  const { stats, revenue, statusBreakdown } = useMemo(() => {
    const list = Array.isArray(bookings) ? bookings : []
    const completed = list.filter((b) => b.status === BOOKING_STATUS.COMPLETED)
    const totalRevenue = completed.reduce((acc, b) => acc + (Number(b.price) || 0), 0)

    const now = new Date()
    const buckets = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
      return { key: `${d.getFullYear()}-${d.getMonth()}`, label: monthLabel(d), revenue: 0, bookings: 0 }
    })
    list.forEach((b) => {
      const date = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt ?? 0)
      const key = `${date.getFullYear()}-${date.getMonth()}`
      const bucket = buckets.find((x) => x.key === key)
      if (bucket) {
        bucket.bookings += 1
        if (b.status === BOOKING_STATUS.COMPLETED) bucket.revenue += Number(b.price) || 0
      }
    })
    const revenue = buckets.map((b) => ({ month: b.label, revenue: b.revenue, bookings: b.bookings }))

    const statusBreakdown = Object.values(BOOKING_STATUS)
      .map((status) => ({
        name: status.charAt(0).toUpperCase() + status.slice(1),
        value: list.filter((b) => b.status === status).length,
        color: BOOKING_COLORS[status],
      }))
      .filter((s) => s.value > 0)

    return {
      stats: {
        total: list.length,
        completed: completed.length,
        revenue: totalRevenue,
        average: completed.length ? totalRevenue / completed.length : 0,
      },
      revenue,
      statusBreakdown,
    }
  }, [bookings])

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Analytics</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          How your services are performing, month by month.
        </p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard icon={BarChart3} label="Total bookings" value={stats.total} loading={loading} accent="brand" index={0} />
        <DashboardCard icon={PackageCheck} label="Completed jobs" value={stats.completed} loading={loading} accent="emerald" index={1} />
        <DashboardCard icon={CircleDollarSign} label="Total revenue" value={formatCurrency(stats.revenue)} loading={loading} accent="indigo" index={2} />
        <DashboardCard icon={Receipt} label="Avg. job value" value={formatCurrency(stats.average)} loading={loading} accent="amber" index={3} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Monthly revenue</CardTitle>
              <CardDescription>Completed bookings, last 6 months.</CardDescription>
            </div>
          </CardHeader>
          <div className="h-64">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenue} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value) || 0)} />
                  <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#revenueGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Booking volume</CardTitle>
              <CardDescription>Bookings received, last 6 months.</CardDescription>
            </div>
          </CardHeader>
          <div className="h-64">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenue} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="bookings" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Status breakdown</CardTitle>
            <CardDescription>Where your bookings currently stand.</CardDescription>
          </div>
        </CardHeader>
        {statusBreakdown.length > 0 ? (
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="h-56 w-56 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    strokeWidth={2}
                  >
                    {statusBreakdown.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="w-full space-y-2">
              {statusBreakdown.map((entry) => (
                <li key={entry.name} className="flex items-center gap-3 text-sm">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span className="flex-1 font-medium">{entry.name}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{entry.value}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <EmptyState
            icon={Star}
            title="No bookings yet"
            description="Once bookings come in, you'll see a breakdown here."
          />
        )}
      </Card>
    </div>
  )
}

export default ProviderAnalyticsPage
