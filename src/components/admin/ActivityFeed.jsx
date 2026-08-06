// ActivityFeed — merged, newest-first stream of recent platform events
// (users, services, bookings, reviews) for the admin dashboard.

import { memo } from 'react'
import { Briefcase, CalendarCheck, Star, Users } from 'lucide-react'
import Avatar from '../common/Avatar'
import EmptyState from '../EmptyState'
import { cn } from '../../utils'

const KIND_META = {
  user: { icon: Users, tone: 'bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300' },
  service: { icon: Briefcase, tone: 'bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-300' },
  booking: { icon: CalendarCheck, tone: 'bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300' },
  review: { icon: Star, tone: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300' },
}

const toMillis = (value) => value?.toMillis?.() ?? new Date(value ?? 0).getTime()

const timeAgo = (value) => {
  const diff = Date.now() - toMillis(value)
  const minutes = Math.max(1, Math.round(diff / 60000))
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days}d ago`
  return new Date(toMillis(value)).toLocaleDateString()
}

const ActivityFeed = memo(({ events = [], loading = false }) => {
  if (loading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        ))}
      </div>
    )
  }

  if (events.length === 0) {
    return <EmptyState icon={Users} title="No activity yet" description="Recent platform events appear here." />
  }

  return (
    <ul className="space-y-1">
      {events.map((event) => {
        const meta = KIND_META[event.kind] ?? KIND_META.user
        const Icon = meta.icon
        const isUser = event.kind === 'user'
        return (
          <li key={`${event.kind}-${event.id}`} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
            {isUser ? (
              <Avatar name={event.title} size="md" className="shrink-0" />
            ) : (
              <span className={cn('inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', meta.tone)}>
                <Icon className="h-4 w-4" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{event.title}</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{event.sub}</p>
            </div>
            <span className="shrink-0 text-xs text-slate-400 dark:text-slate-500">{timeAgo(event.createdAt)}</span>
          </li>
        )
      })}
    </ul>
  )
})

export default ActivityFeed
