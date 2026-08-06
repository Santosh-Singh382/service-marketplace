// NotificationItem — a single notification row with a type icon, unread dot,
// relative time and a delete button.

import {
  CalendarCheck,
  MessageCircle,
  Star,
  Wallet,
  X,
  Bell,
} from 'lucide-react'
import { NOTIFICATION_TYPES } from '../../constants'
import { cn, formatTime } from '../../utils'

const TYPE_STYLES = {
  [NOTIFICATION_TYPES.BOOKING]: { icon: CalendarCheck, classes: 'bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-300' },
  [NOTIFICATION_TYPES.CHAT]: { icon: MessageCircle, classes: 'bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300' },
  [NOTIFICATION_TYPES.REVIEW]: { icon: Star, classes: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300' },
  [NOTIFICATION_TYPES.PAYMENT]: { icon: Wallet, classes: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300' },
  [NOTIFICATION_TYPES.SYSTEM]: { icon: Bell, classes: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
}

const NotificationItem = ({
  notification = {},
  onOpen = () => {},
  onDelete = () => {},
}) => {
  const style = TYPE_STYLES[notification.type] ?? TYPE_STYLES[NOTIFICATION_TYPES.SYSTEM]
  const Icon = style.icon

  return (
    <button
      type="button"
      onClick={() => onOpen(notification)}
      className={cn(
        'group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60',
        !notification.read && 'bg-brand-50/60 dark:bg-brand-900/10'
      )}
    >
      <span
        className={cn(
          'mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
          style.classes
        )}
      >
        <Icon className="h-4 w-4" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-slate-900 dark:text-white">
          {notification.title}
        </span>
        <span className="mt-0.5 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {notification.message}
        </span>
        <span className="mt-1 block text-[10px] uppercase tracking-wide text-slate-400">
          {formatTime(notification.createdAt)}
        </span>
      </span>

      <span className="flex shrink-0 items-center gap-1.5">
        {!notification.read && (
          <span className="h-2 w-2 rounded-full bg-brand-500" title="Unread" />
        )}
        <span
          role="button"
          tabIndex={-1}
          onClick={(event) => {
            event.stopPropagation()
            onDelete(notification)
          }}
          className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-300 opacity-0 transition group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-900/20"
          title="Delete"
        >
          <X className="h-3.5 w-3.5" />
        </span>
      </span>
    </button>
  )
}

export default NotificationItem
