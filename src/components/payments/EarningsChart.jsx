// EarningsChart — bar (monthly revenue) or line (earnings trend) chart for the
// provider earnings dashboard and the admin payment analytics. Theme-aware.

import { memo } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import ChartCard, { ChartTooltip } from '../admin/charts/ChartCard'
import { useChartTheme } from '../admin/charts/useChartTheme'
import { formatCurrency } from '../../utils'

const money = (value) => formatCurrency(value, { maximumFractionDigits: 0 })

/**
 * @param {{
 *   variant?: 'bar' | 'line',
 *   data?: { label: string, value: number }[],
 *   title: string,
 *   description?: string,
 *   height?: number,
 *   loading?: boolean,
 *   accent?: string,
 * }} props
 */
const EarningsChart = memo(
  ({
    variant = 'bar',
    data = [],
    title,
    description,
    height = 260,
    loading = false,
    accent = '#6366f1',
  }) => {
    const theme = useChartTheme()
    const axisProps = { tick: { fontSize: 11, fill: theme.axis }, axisLine: false, tickLine: false }
    const empty = !Array.isArray(data) || data.length === 0

    const chart = (
      <ResponsiveContainer width="100%" height={height}>
        {variant === 'line' ? (
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={theme.grid} vertical={false} />
            <XAxis dataKey="label" {...axisProps} />
            <YAxis {...axisProps} width={58} tickFormatter={money} />
            <Tooltip content={<ChartTooltip formatter={money} />} cursor={{ stroke: theme.grid }} />
            <Area
              type="monotone"
              dataKey="value"
              name="Earnings"
              stroke={accent}
              strokeWidth={2.5}
              fillOpacity={0.25}
              fill={accent}
            />
          </AreaChart>
        ) : (
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={theme.grid} vertical={false} />
            <XAxis dataKey="label" {...axisProps} />
            <YAxis {...axisProps} width={58} tickFormatter={money} />
            <Tooltip content={<ChartTooltip formatter={money} />} cursor={{ fill: 'transparent' }} />
            <Bar dataKey="value" name="Earnings" fill={accent} radius={[6, 6, 0, 0]} maxBarSize={42} />
          </BarChart>
        )}
      </ResponsiveContainer>
    )

    return (
      <ChartCard
        title={title}
        description={description}
        height={height}
        loading={loading}
        empty={empty}
        emptyMessage="No earnings data available yet."
      >
        {chart}
      </ChartCard>
    )
  }
)

export default EarningsChart
