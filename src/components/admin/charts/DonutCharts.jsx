// DonutCharts — share-of-total pie charts (bookings by status, users by role)
// with a compact legend. Memoized and theme-aware.

import { memo } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { ChartTooltip } from './ChartCard'

const PALETTE = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#0ea5e9', '#8b5cf6', '#14b8a6', '#f97316']

const Donut = ({ data = [], centerValue, centerLabel, height = 240, title }) => {
  const total = data.reduce((sum, d) => sum + (Number(d.value) || 0), 0)
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="relative w-full" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<ChartTooltip />} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius="62%"
              outerRadius="88%"
              paddingAngle={2}
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell key={entry.label ?? index} fill={entry.color ?? PALETTE[index % PALETTE.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-bold text-slate-900 dark:text-white">{centerValue}</span>
          <span className="text-xs text-slate-500 dark:text-slate-400">{centerLabel}</span>
        </div>
      </div>
      <ul className="w-full space-y-2 sm:w-auto">
        {data.map((item, index) => (
          <li key={item.label ?? index} className="flex items-center gap-2 text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: item.color ?? PALETTE[index % PALETTE.length] }}
            />
            <span className="capitalize text-slate-600 dark:text-slate-300">{item.label}</span>
            <span className="ml-auto pl-4 font-semibold text-slate-900 dark:text-white">{item.value}</span>
          </li>
        ))}
      </ul>
      {title && (
        <p className="sr-only">
          {title}: {total} total
        </p>
      )}
    </div>
  )
}

export const BookingsStatusDonut = memo(({ data = [], total = 0 }) => (
  <Donut data={data} centerValue={total} centerLabel="bookings" title="Bookings by status" />
))

export const UsersByRoleDonut = memo(({ data = [], total = 0 }) => (
  <Donut data={data} centerValue={total} centerLabel="users" title="Users by role" />
))
