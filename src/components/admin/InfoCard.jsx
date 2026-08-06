// InfoCard — titled grid of label/value pairs for admin detail screens.
// Blank values fall back to "N/A" so rows are never empty.

import Card, { CardHeader, CardTitle } from '../common/Card'
import { cn } from '../../utils'

/**
 * @param {{
 *   title: string,
 *   icon?: React.ReactNode,
 *   items?: { label: string, value?: React.ReactNode, full?: boolean }[],
 *   columns?: 1 | 2,
 *   loading?: boolean,
 *   className?: string,
 * }} props
 */
const InfoCard = ({
  title,
  icon,
  items = [],
  columns = 2,
  loading = false,
  className = '',
}) => {
  const gridClass = columns === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'

  return (
    <Card className={`h-auto min-h-fit overflow-visible p-6 ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {icon && <span className="text-slate-400">{icon}</span>}
          {title}
        </CardTitle>
      </CardHeader>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
              <div className="h-3 w-20 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
              <div className="h-4 w-28 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
            </div>
          ))}
        </div>
      ) : (
        <div className={cn('grid gap-3', gridClass)}>
          {items.map((item) => (
            <div
              key={item.label}
              className={cn(
                'min-w-0 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50',
                item.full && 'sm:col-span-2'
              )}
            >
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {item.label}
              </dt>
              <dd className="mt-0.5 break-words text-sm font-semibold text-slate-900 dark:text-white">
                {item.value || 'N/A'}
              </dd>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

export default InfoCard
