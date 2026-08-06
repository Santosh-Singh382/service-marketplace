// AdminNotificationsCard — dashboard panel showing the current admin's recent
// notifications with a mark-all-read action. Mirrors the header bell's data
// source so both stay in sync.

import { CheckCheck, Inbox } from 'lucide-react'
import NotificationCard from '../NotificationCard'
import EmptyState from '../EmptyState'
import { useAuth } from '../../context/AuthContext'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { markAllNotificationsRead, markNotificationRead } from '../../services/notificationService'
import { COLLECTIONS } from '../../constants'

const AdminNotificationsCard = () => {
  const { profile } = useAuth()
  const uid = profile?.id

  const { docs: notifications, loading } = useRealtimeCollection({
    collection: COLLECTIONS.NOTIFICATIONS,
    field: 'userId',
    value: uid,
    orderByField: 'createdAt',
    direction: 'desc',
    limitCount: 6,
  })

  const unread = notifications.filter((n) => !n.read).length

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead(uid).catch(() => {})
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
        ))}
      </div>
    )
  }

  if (notifications.length === 0) {
    return (
      <EmptyState icon={Inbox} title="No notifications" description="System alerts and updates will appear here." />
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {unread > 0 ? `${unread} unread notification${unread > 1 ? 's' : ''}` : 'All caught up'}
        </p>
        {unread > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark all read
          </button>
        )}
      </div>
      {notifications.map((notification, index) => (
        <NotificationCard
          key={notification.id}
          notification={notification}
          index={index}
          onRead={() => markNotificationRead(notification.id).catch(() => {})}
        />
      ))}
    </div>
  )
}

export default AdminNotificationsCard
