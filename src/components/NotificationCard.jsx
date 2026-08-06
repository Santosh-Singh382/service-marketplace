// NotificationCard — presentational notification row with unread highlight.
// Parents decide navigation; the card just renders title, message, type icon
// and an optional "mark read" action.

import { motion } from 'framer-motion'
import { CalendarCheck, MessageCircle } from 'lucide-react'
import { cn, formatDate } from '../utils'

const TYPE_ICONS = {
  booking: CalendarCheck,
  system: MessageCircle,
}

const TYPE_STYLES = {
  booking: 'bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300',
  system: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
}

const NotificationCard = ({ notification, onRead, index = 0 }) => {
  const Icon = TYPE_ICONS[notification.type] ?? MessageCircle

  const body = (
    <div
      className={cn(
        'flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition',
        notification.read
          ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
          : 'border-brand-200 bg-brand-50/60 dark:border-brand-900/40 dark:bg-brand-900/10'
      )}
    >
      <span className={cn('inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', TYPE_STYLES[notification.type] ?? TYPE_STYLES.system)}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
            {notification.title}
          </p>
          {!notification.read && (
            <span className="h-2 w-2 shrink-0 rounded-full bg-brand-500" aria-label="Unread" />
          )}
        </div>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {notification.message}
        </p>
        <p className="mt-1 text-[10px] uppercase tracking-wider text-slate-400">
          {formatDate(notification.createdAt)}
        </p>
      </div>
      {onRead && !notification.read && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onRead()
          }}
          className="shrink-0 text-[11px] font-semibold text-brand-600 hover:underline dark:text-brand-300"
        >
          Mark read
        </button>
      )}
    </div>
  )

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05, duration: 0.25 }}>
      {body}
    </motion.div>
  )
}

export default NotificationCard
