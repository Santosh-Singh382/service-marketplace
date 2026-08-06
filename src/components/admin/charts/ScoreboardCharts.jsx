// ScoreboardCharts — horizontal bar charts for ranked lists (top services,
// top providers). Memoized and theme-aware.

import { memo } from 'react'
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartTooltip } from './ChartCard'
import { useChartTheme } from './useChartTheme'

const PALETTE = ['#6366f1', '#8b5cf6', '#0ea5e9', '#14b8a6', '#10b981', '#f59e0b']

const ScoreboardBar = memo(({ data = [], color = '#6366f1', height = 240 }) => {
  const theme = useChartTheme()
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, bottom: 0, left: 0 }}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="label"
          width={120}
          tick={{ fontSize: 12, fill: theme.axis }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'transparent' }} />
        <Bar dataKey="value" name="Count" radius={[0, 6, 6, 0]} maxBarSize={16}>
          {data.map((entry, index) => (
            <Cell key={entry.label ?? index} fill={PALETTE[index % PALETTE.length] ?? color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
})

export const TopServicesChart = memo(({ data = [], height = 240 }) => (
  <ScoreboardBar data={data} height={height} />
))

export const TopProvidersChart = memo(({ data = [], height = 240 }) => (
  <ScoreboardBar data={data} color="#10b981" height={height} />
))
