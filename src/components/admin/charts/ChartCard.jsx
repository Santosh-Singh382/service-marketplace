// ChartCard — surface that hosts a Recharts chart with a title, optional
// action and graceful loading/empty states. Also exports the shared ChartTooltip
// used by every chart so tooltip styling stays consistent with the theme.

import Card, { CardDescription, CardHeader, CardTitle } from '../../common/Card'
import { useChartTheme } from './useChartTheme'

const ChartSkeleton = () => (
  <div className="space-y-3 py-4">
    <div className="h-32 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
    <div className="flex gap-2">
      <div className="h-2.5 w-24 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800" />
      <div className="h-2.5 w-16 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800" />
    </div>
  </div>
)

export const ChartTooltip = ({ active, payload, label, formatter }) => {
  const theme = useChartTheme()
  if (!active || !payload?.length) return null
  return (
    <div
      className="rounded-xl border px-3 py-2 text-xs shadow-xl"
      style={{ background: theme.tooltipBg, borderColor: theme.tooltipBorder }}
    >
      {label && (
        <p className="mb-1.5 font-semibold" style={{ color: theme.tooltipLabel }}>
          {label}
        </p>
      )}
      {payload.map((entry, index) => (
        <p
          key={index}
          className="flex items-center gap-1.5"
          style={{ color: theme.tooltipText }}
        >
          <span
            className="inline-block h-2 w-2 shrink-0 rounded-full"
            style={{ background: entry.color || entry.payload?.fill || '#6366f1' }}
          />
          <span>{entry.name}:</span>
          <span className="font-semibold">{formatter ? formatter(entry.value) : entry.value}</span>
        </p>
      ))}
    </div>
  )
}

export const EmptyChart = ({ message = 'No data available yet.' }) => (
  <div className="flex h-full min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 text-center text-sm text-slate-400 dark:border-slate-700 dark:text-slate-500">
    {message}
  </div>
)

const ChartCard = ({
  title,
  description,
  action,
  children,
  height = 280,
  loading = false,
  empty = false,
  emptyMessage,
}) => {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {action}
      </CardHeader>
      <div className="flex-1" style={{ minHeight: height }}>
        {loading ? (
          <ChartSkeleton />
        ) : empty ? (
          <EmptyChart message={emptyMessage} />
        ) : (
          children
        )}
      </div>
    </Card>
  )
}

export default ChartCard
