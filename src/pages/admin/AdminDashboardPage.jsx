// AdminDashboardPage — enterprise-grade analytics dashboard. Live KPIs with
// trends, twelve Recharts visualisations (lazy-loaded), platform analytics,
// activity and notification feeds, reports with CSV/Excel/PDF export and an
// admin support-ticket inbox. Auto-refreshes every 30 seconds.

import { lazy, Suspense, useMemo } from 'react'
import {
  Activity,
  Ban,
  Bell,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  FileBarChart,
  LifeBuoy,
  Percent,
  RefreshCw,
  ShieldCheck,
  Star,
  StarHalf,
  TrendingUp,
  UserRound,
  Users,
  XCircle,
} from 'lucide-react'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import KpiCard from '../../components/admin/KpiCard'
import ActivityFeed from '../../components/admin/ActivityFeed'
import AdminNotificationsCard from '../../components/admin/AdminNotificationsCard'
import ExportMenu from '../../components/admin/ExportMenu'
import ReportsPanel from '../../components/admin/ReportsPanel'
import SupportTicketsPanel from '../../components/admin/SupportTicketsPanel'
import ChartCard from '../../components/admin/charts/ChartCard'
import useDashboardData from '../../hooks/useDashboardData'
import { formatCurrency } from '../../utils'

// Lazy-load the heavy Recharts modules so the dashboard shell paints first.
// The export/report/ticket panels are statically imported so ExportMenu is
// always in scope (and to match the app's import conventions).
const RevenueTrendChart = lazy(() =>
  import('../../components/admin/charts/TrendCharts').then((m) => ({ default: m.RevenueTrendChart }))
)
const BookingsTrendChart = lazy(() =>
  import('../../components/admin/charts/TrendCharts').then((m) => ({ default: m.BookingsTrendChart }))
)
const UsersTrendChart = lazy(() =>
  import('../../components/admin/charts/TrendCharts').then((m) => ({ default: m.UsersTrendChart }))
)
const BookingsStatusDonut = lazy(() =>
  import('../../components/admin/charts/DonutCharts').then((m) => ({ default: m.BookingsStatusDonut }))
)
const UsersByRoleDonut = lazy(() =>
  import('../../components/admin/charts/DonutCharts').then((m) => ({ default: m.UsersByRoleDonut }))
)
const ServicesByCategoryChart = lazy(() =>
  import('../../components/admin/charts/BarCharts').then((m) => ({ default: m.ServicesByCategoryChart }))
)
const BookingsByWeekdayChart = lazy(() =>
  import('../../components/admin/charts/BarCharts').then((m) => ({ default: m.BookingsByWeekdayChart }))
)
const RevenueByCategoryChart = lazy(() =>
  import('../../components/admin/charts/BarCharts').then((m) => ({ default: m.RevenueByCategoryChart }))
)
const AvgRatingChart = lazy(() =>
  import('../../components/admin/charts/BarCharts').then((m) => ({ default: m.AvgRatingChart }))
)
const ConversionFunnelChart = lazy(() =>
  import('../../components/admin/charts/BarCharts').then((m) => ({ default: m.ConversionFunnelChart }))
)
const TopServicesChart = lazy(() =>
  import('../../components/admin/charts/ScoreboardCharts').then((m) => ({ default: m.TopServicesChart }))
)
const TopProvidersChart = lazy(() =>
  import('../../components/admin/charts/ScoreboardCharts').then((m) => ({ default: m.TopProvidersChart }))
)

const hasData = (list) => Array.isArray(list) && list.length > 0

const SectionHeader = ({ icon: Icon, title, subtitle }) => (
  <div className="flex items-center gap-3">
    {Icon && (
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
        <Icon className="h-4 w-4" />
      </span>
    )}
    <div>
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
      {subtitle && <p className="text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
    </div>
  </div>
)

const ChartBlock = ({ title, description, loading, empty, emptyMessage, children }) => (
  <ChartCard title={title} description={description} loading={loading} empty={empty} emptyMessage={emptyMessage}>
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center text-sm text-slate-400 dark:text-slate-500">
          Loading chart…
        </div>
      }
    >
      {children}
    </Suspense>
  </ChartCard>
)

const AdminDashboardPage = () => {
  const { snapshot, lastUpdated, loading, refreshing, error, refresh } = useDashboardData()

  const totals = useMemo(() => snapshot?.totals ?? {}, [snapshot])
  const trends = useMemo(() => snapshot?.trends ?? {}, [snapshot])
  const series = useMemo(() => snapshot?.series ?? {}, [snapshot])
  const breakdowns = useMemo(() => snapshot?.breakdowns ?? {}, [snapshot])

  const kpis = useMemo(
    () => [
      { id: 'users', icon: Users, label: 'Total users', value: totals.users, trend: trends.users, accent: 'brand', to: '/admin/users', tooltip: 'Every registered account across the platform.' },
      { id: 'customers', icon: UserRound, label: 'Active customers', value: totals.customers, accent: 'indigo', to: '/admin/users', tooltip: 'Accounts registered with the customer role.' },
      { id: 'providers', icon: ShieldCheck, label: 'Providers', value: totals.providers, trend: trends.providers, accent: 'emerald', to: '/admin/providers', tooltip: 'Accounts registered with the provider role.' },
      { id: 'pendingProviders', icon: Clock3, label: 'Pending approvals', value: totals.pendingProviders, accent: 'amber', to: '/admin/providers', tooltip: 'Providers still awaiting verification.' },
      { id: 'blocked', icon: Ban, label: 'Blocked accounts', value: totals.blockedUsers, accent: 'rose', to: '/admin/users', tooltip: 'Accounts blocked from signing in.' },
      { id: 'services', icon: Briefcase, label: 'Services', value: totals.services, trend: trends.services, accent: 'sky', to: '/admin/services', tooltip: 'Total service listings including drafts.' },
      { id: 'bookings', icon: CalendarCheck, label: 'Bookings', value: totals.bookings, trend: trends.bookings, accent: 'violet', to: '/admin/bookings', tooltip: 'Total booking requests received.' },
      { id: 'completed', icon: CheckCircle2, label: 'Completed', value: totals.completed, trend: trends.completed, accent: 'emerald', to: '/admin/bookings', tooltip: 'Bookings marked completed.' },
      { id: 'pendingBookings', icon: Clock3, label: 'Pending bookings', value: totals.pendingBookings, accent: 'amber', to: '/admin/bookings', tooltip: 'Bookings awaiting a provider response.' },
      { id: 'cancelled', icon: XCircle, label: 'Cancelled', value: totals.cancelled, accent: 'rose', to: '/admin/bookings', tooltip: 'Bookings cancelled by either party.' },
      { id: 'conversion', icon: Percent, label: 'Conversion rate', value: totals.conversionRate, accent: 'cyan', format: (v) => `${v}%`, tooltip: 'Completed bookings as a share of all bookings.' },
      { id: 'reviews', icon: Star, label: 'Reviews', value: totals.reviews, trend: trends.reviews, accent: 'rose', to: '/admin/reviews', tooltip: 'Reviews left on completed services.' },
      { id: 'rating', icon: StarHalf, label: 'Avg rating', value: totals.avgRating, accent: 'amber', format: (v) => Number(v).toFixed(1), tooltip: 'Average review rating across the platform.' },
      { id: 'revenue', icon: CircleDollarSign, label: 'Revenue', value: totals.revenue, trend: trends.revenue, accent: 'emerald', format: (v) => formatCurrency(v), tooltip: 'Gross value of completed bookings.' },
      { id: 'tickets', icon: LifeBuoy, label: 'Open tickets', value: totals.openTickets, accent: 'indigo', tooltip: 'Support tickets awaiting resolution.' },
    ],
    [totals, trends]
  )

  return (
    <div className="space-y-8">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Platform analytics</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Live overview of ServiceHub health and performance.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Last updated {lastUpdated ? lastUpdated.toLocaleTimeString() : '—'}
          </span>
          <button
            type="button"
            onClick={() => refresh()}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className={refreshing ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
          <ExportMenu snapshot={snapshot} disabled={loading} />
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-900/20 dark:text-rose-300">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => refresh()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        </div>
      )}

      {/* KPI grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {kpis.map((kpi, index) => (
          <KpiCard key={kpi.id} {...kpi} loading={loading} index={index} />
        ))}
      </div>

      {/* Performance trends */}
      <div className="space-y-5">
        <SectionHeader icon={TrendingUp} title="Performance" subtitle="Daily activity over the last 30 days." />
        <div className="grid gap-6 lg:grid-cols-3">
          <ChartBlock
            title="Revenue trend"
            description="Gross value of completed bookings per day."
            loading={loading}
            empty={!hasData(series.revenueByDay)}
            emptyMessage="No completed bookings yet."
          >
            <RevenueTrendChart data={series.revenueByDay ?? []} />
          </ChartBlock>
          <ChartBlock
            title="Bookings trend"
            description="Booking requests received per day."
            loading={loading}
            empty={!hasData(series.bookingsByDay)}
          >
            <BookingsTrendChart data={series.bookingsByDay ?? []} />
          </ChartBlock>
          <ChartBlock
            title="New users"
            description="Accounts created per day."
            loading={loading}
            empty={!hasData(series.usersByDay)}
          >
            <UsersTrendChart data={series.usersByDay ?? []} />
          </ChartBlock>
        </div>
      </div>

      {/* Distribution */}
      <div className="space-y-5">
        <SectionHeader icon={Users} title="Distribution" subtitle="How accounts and bookings break down." />
        <div className="grid gap-6 lg:grid-cols-3">
          <ChartBlock
            title="Bookings by status"
            description="Where every booking sits in the lifecycle."
            loading={loading}
            empty={!hasData(breakdowns.bookingsByStatus)}
          >
            <BookingsStatusDonut data={breakdowns.bookingsByStatus ?? []} total={totals.bookings ?? 0} />
          </ChartBlock>
          <ChartBlock
            title="Users by role"
            description="Account distribution across roles."
            loading={loading}
            empty={!hasData(breakdowns.usersByRole)}
          >
            <UsersByRoleDonut data={breakdowns.usersByRole ?? []} total={totals.users ?? 0} />
          </ChartBlock>
          <ChartBlock
            title="Services by category"
            description="Most populated listing categories."
            loading={loading}
            empty={!hasData(breakdowns.servicesByCategory)}
          >
            <ServicesByCategoryChart data={breakdowns.servicesByCategory ?? []} />
          </ChartBlock>
        </div>
      </div>

      {/* Revenue & quality */}
      <div className="space-y-5">
        <SectionHeader icon={CircleDollarSign} title="Revenue & quality" subtitle="Money movement and service quality." />
        <div className="grid gap-6 lg:grid-cols-3">
          <ChartBlock
            title="Revenue by category"
            description="Listed price range per category."
            loading={loading}
            empty={!hasData(breakdowns.revenueByCategory)}
          >
            <RevenueByCategoryChart data={breakdowns.revenueByCategory ?? []} />
          </ChartBlock>
          <ChartBlock
            title="Bookings by weekday"
            description="Demand patterns across the week."
            loading={loading}
            empty={!hasData(series.bookingsByWeekday)}
          >
            <BookingsByWeekdayChart data={series.bookingsByWeekday ?? []} />
          </ChartBlock>
          <ChartBlock
            title="Avg rating by category"
            description="Customer satisfaction per category."
            loading={loading}
            empty={!hasData(breakdowns.avgRatingByCategory)}
          >
            <AvgRatingChart data={breakdowns.avgRatingByCategory ?? []} />
          </ChartBlock>
        </div>
      </div>

      {/* Funnel & leaders */}
      <div className="space-y-5">
        <SectionHeader icon={Activity} title="Funnel & leaders" subtitle="Booking lifecycle and top performers." />
        <div className="grid gap-6 lg:grid-cols-3">
          <ChartBlock
            title="Booking funnel"
            description="From request to completed to rated."
            loading={loading}
            empty={!hasData(breakdowns.bookingStages)}
          >
            <ConversionFunnelChart data={breakdowns.bookingStages ?? []} />
          </ChartBlock>
          <ChartBlock
            title="Top services"
            description="Services receiving the most bookings."
            loading={loading}
            empty={!hasData(breakdowns.topServices)}
          >
            <TopServicesChart data={breakdowns.topServices ?? []} />
          </ChartBlock>
          <ChartBlock
            title="Top providers"
            description="Providers with the most completed bookings."
            loading={loading}
            empty={!hasData(breakdowns.topProviders)}
          >
            <TopProvidersChart data={breakdowns.topProviders ?? []} />
          </ChartBlock>
        </div>
      </div>

      {/* Platform analytics banner */}
      <div className="rounded-3xl bg-gradient-to-br from-brand-700 to-indigo-800 p-6 text-white shadow-glow sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-200">
              <TrendingUp className="h-4 w-4" /> Platform analytics
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Revenue from completed bookings</h2>
            <p className="mt-1 text-sm text-brand-200">Fully derived from real Firestore data.</p>
          </div>
          <div className="text-right">
            <p className="flex items-center justify-end gap-2 text-3xl font-bold">
              <CircleDollarSign className="h-7 w-7 text-emerald-300" />
              {formatCurrency(totals.revenue)}
            </p>
            <p className="text-xs text-brand-200">{totals.completed ?? 0} completed bookings included</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
          {[
            { label: 'Conversion rate', value: `${totals.conversionRate ?? 0}%` },
            { label: 'Average rating', value: Number(totals.avgRating ?? 0).toFixed(1) },
            { label: 'Active services', value: totals.activeServices ?? 0 },
            { label: 'Open tickets', value: totals.openTickets ?? 0 },
          ].map((item) => (
            <div key={item.label}>
              <p className="text-xs text-brand-200">{item.label}</p>
              <p className="mt-1 text-xl font-bold">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Activity + notifications */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Recent activity</CardTitle>
              <CardDescription>Newest platform events.</CardDescription>
            </div>
          </CardHeader>
          <ActivityFeed events={snapshot?.recent ?? []} loading={loading} />
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Notifications</CardTitle>
              <CardDescription>Alerts for your admin account.</CardDescription>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              <Bell className="h-3 w-3" /> Live
            </span>
          </CardHeader>
          <AdminNotificationsCard />
        </Card>
      </div>

      {/* Reports */}
      <div className="space-y-5">
        <SectionHeader icon={FileBarChart} title="Reports" subtitle="Download a snapshot of the current analytics." />
        <ReportsPanel snapshot={snapshot} loading={loading} />
      </div>

      {/* Support tickets */}
      <div className="space-y-5">
        <SectionHeader icon={LifeBuoy} title="Support tickets" subtitle="Resolve open user requests." />
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Open tickets</CardTitle>
              <CardDescription>Incoming requests from users.</CardDescription>
            </div>
          </CardHeader>
          <SupportTicketsPanel tickets={snapshot?.tickets?.list ?? []} loading={loading} />
        </Card>
      </div>
    </div>
  )
}

export default AdminDashboardPage
