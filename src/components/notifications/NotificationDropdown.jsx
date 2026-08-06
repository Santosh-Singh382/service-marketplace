// NotificationDropdown — animated dropdown panel used by the notification
// bell. Renders recent notifications with mark-all-read, per-item delete and
// a link to the full notification page.

import { AnimatePresence, motion } from 'framer-motion'
import { CheckCheck, Inbox } from 'lucide-react'
import { Link } from 'react-router-dom'
import NotificationItem from './NotificationItem'

const NotificationDropdown = ({
  open = false,
  notifications = [],
  loading = false,
  unread = 0,
  onMarkAllRead = () => {},
  onOpen = () => {},
  onDelete = () => {},
  onClose = () => {},
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={{ duration: 0.15 }}
          className="absolute right-0 z-40 mt-2 w-80 origin-top-right overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 space-y-1 overflow-y-auto p-2">
            {loading ? (
              <div className="space-y-2 p-1">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
                ))}
              </div>
            ) : notifications.length > 0 ? (
              notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onOpen={onOpen}
                  onDelete={onDelete}
                />
              ))
            ) : (
              <div className="flex flex-col items-center gap-2 py-6 text-center">
                <Inbox className="h-6 w-6 text-slate-300 dark:text-slate-600" />
                <p className="text-sm text-slate-500 dark:text-slate-400">No notifications yet</p>
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 p-2 dark:border-slate-800">
            <Link
              to="/notifications"
              onClick={onClose}
              className="block rounded-lg px-3 py-2 text-center text-xs font-semibold text-brand-600 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-900/20"
            >
              View all notifications
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default NotificationDropdown
