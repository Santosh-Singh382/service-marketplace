// BarCharts — vertical bar charts for categorical breakdowns: services per
// category, bookings by weekday, revenue by category, average rating by
// category and the booking conversion funnel. Memoized and theme-aware.

import { memo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartTooltip } from './ChartCard'
import { useChartTheme } from './useChartTheme'

const currency = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)

const PALETTE = ['#6366f1', '#8b5cf6', '#0ea5e9', '#14b8a6', '#10b981', '#f59e0b', '#f43f5e', '#f97316']

const axisProps = (theme) => ({
  tick: { fontSize: 11, fill: theme.axis },
  axisLine: false,
  tickLine: false,
})

const BaseBarChart = memo(({ data, formatter, height = 260, money = false }) => {
  const theme = useChartTheme()
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={theme.grid} vertical={false} />
        <XAxis dataKey="label" {...axisProps(theme)} interval={0} />
        <YAxis {...axisProps(theme)} width={money ? 58 : 36} tickFormatter={money ? currency : undefined} />
        <Tooltip content={<ChartTooltip formatter={formatter} />} cursor={{ fill: 'transparent' }} />
        <Bar dataKey="value" name="Value" radius={[6, 6, 0, 0]} maxBarSize={42}>
          {data.map((entry, index) => (
            <Cell key={entry.label ?? index} fill={entry.color ?? PALETTE[index % PALETTE.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
})

export const ServicesByCategoryChart = memo(({ data = [], height = 260 }) => (
  <BaseBarChart data={data} height={height} />
))

export const BookingsByWeekdayChart = memo(({ data = [], height = 260 }) => (
  <BaseBarChart data={data} height={height} />
))

export const RevenueByCategoryChart = memo(({ data = [], height = 260 }) => (
  <BaseBarChart data={data} money height={height} formatter={currency} />
))

export const AvgRatingChart = memo(({ data = [], height = 260 }) => {
  const theme = useChartTheme()
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={theme.grid} vertical={false} />
        <XAxis dataKey="label" {...axisProps(theme)} interval={0} />
        <YAxis {...axisProps(theme)} width={36} domain={[0, 5]} allowDecimals />
        <Tooltip
          content={<ChartTooltip formatter={(v) => `${Number(v).toFixed(2)} / 5`} />}
          cursor={{ fill: 'transparent' }}
        />
        <Bar dataKey="value" name="Avg rating" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={42} />
      </BarChart>
    </ResponsiveContainer>
  )
})

export const ConversionFunnelChart = memo(({ data = [], height = 260 }) => (
  <BaseBarChart data={data} height={height} />
))
