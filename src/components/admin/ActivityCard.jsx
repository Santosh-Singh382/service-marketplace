// ActivityCard — titled list used for recent-bookings / recent-activity panels
// on admin detail screens. Handles loading skeletons and an empty state.

import { Link } from 'react-router-dom'
import { Inbox } from 'lucide-react'
import Card, { CardHeader, CardTitle } from '../common/Card'
import EmptyState from '../EmptyState'
import { cn } from '../../utils'

/**
 * @param {{
 *   title: string,
 *   icon?: React.ReactNode,
 *   items?: {
 *     icon?: React.ReactNode,
 *     title: React.ReactNode,
 *     subtitle?: React.ReactNode,
 *     time?: string,
 *     to?: string,
 *   }[],
 *   loading?: boolean,
 *   skeletonCount?: number,
 *   emptyTitle?: string,
 *   emptyDescription?: string,
 *   footer?: React.ReactNode,
 *   className?: string,
 * }} props
 */
const ActivityCard = ({
  title,
  icon,
  items = [],
  loading = false,
  skeletonCount = 4,
  emptyTitle = 'Nothing here yet',
  emptyDescription = 'Items will appear here over time.',
  footer,
  className = '',
}) => {
  return (
    <Card className={`flex h-auto min-h-fit flex-col overflow-visible p-6 ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {icon && <span className="text-slate-400">{icon}</span>}
          {title}
        </CardTitle>
      </CardHeader>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: skeletonCount }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="h-9 w-9 shrink-0 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="h-3.5 w-3/5 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                <div className="h-3 w-2/5 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={emptyTitle}
          description={emptyDescription}
          className="py-8"
        />
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {items.map((item, index) => {
            const row = (
              <li
                key={index}
                className={cn(
                  'flex items-start gap-3 py-3',
                  index === 0 && 'pt-0',
                  'last:pb-0'
                )}
              >
                {item.icon && (
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {item.icon}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-medium leading-snug text-slate-900 dark:text-white">
                    {item.title}
                  </p>
                  {item.subtitle && (
                    <p className="mt-0.5 break-words text-xs leading-snug text-slate-500 dark:text-slate-400">
                      {item.subtitle}
                    </p>
                  )}
                </div>
                {item.time && (
                  <span className="shrink-0 text-xs text-slate-400 dark:text-slate-500">
                    {item.time}
                  </span>
                )}
              </li>
            )
            return item.to ? (
              <Link key={index} to={item.to} className="block transition hover:bg-slate-50 dark:hover:bg-slate-800/40">
                {row}
              </Link>
            ) : (
              row
            )
          })}
        </ul>
      )}

      {footer && <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">{footer}</div>}
    </Card>
  )
}

export default ActivityCard
