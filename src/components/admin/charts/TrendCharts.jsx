// TrendCharts — area/line charts for revenue, bookings and new-user growth
// over the trailing 30 days. Memoized and theme-aware.

import { memo } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartTooltip } from './ChartCard'
import { useChartTheme } from './useChartTheme'

const currency = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)

const axisProps = (theme) => ({
  tick: { fontSize: 11, fill: theme.axis },
  axisLine: false,
  tickLine: false,
})

export const RevenueTrendChart = memo(({ data = [], height = 260 }) => {
  const theme = useChartTheme()
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={theme.grid} vertical={false} />
        <XAxis dataKey="label" {...axisProps(theme)} />
        <YAxis {...axisProps(theme)} width={58} tickFormatter={currency} />
        <Tooltip content={<ChartTooltip formatter={currency} />} cursor={{ stroke: theme.grid }} />
        <Area
          type="monotone"
          dataKey="value"
          name="Revenue"
          stroke="#10b981"
          strokeWidth={2.5}
          fill="url(#revenueFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
})

export const BookingsTrendChart = memo(({ data = [], height = 260 }) => {
  const theme = useChartTheme()
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id="bookingsFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={theme.grid} vertical={false} />
        <XAxis dataKey="label" {...axisProps(theme)} />
        <YAxis {...axisProps(theme)} width={36} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: theme.grid }} />
        <Area
          type="monotone"
          dataKey="value"
          name="Bookings"
          stroke="#6366f1"
          strokeWidth={2.5}
          fill="url(#bookingsFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
})

export const UsersTrendChart = memo(({ data = [], height = 260 }) => {
  const theme = useChartTheme()
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={theme.grid} vertical={false} />
        <XAxis dataKey="label" {...axisProps(theme)} />
        <YAxis {...axisProps(theme)} width={36} allowDecimals={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: theme.grid }} />
        <Line
          type="monotone"
          dataKey="value"
          name="New users"
          stroke="#0ea5e9"
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
})
