// NotificationsPage — full notification history for the signed-in user.
// Unread items can be marked read individually or all at once; items can be
// deleted to clear the feed.

import { useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCheck, Inbox } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import Card, { CardHeader, CardTitle, CardDescription } from '../components/common/Card'
import Button from '../components/common/Button'
import NotificationItem from '../components/notifications/NotificationItem'
import BookingSkeleton from '../components/BookingSkeleton'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/AuthContext'
import { useRealtimeCollection } from '../hooks/useRealtimeCollection'
import {
  deleteNotification,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService'
import { COLLECTIONS, NOTIFICATION_TYPES, ROLES } from '../constants'

const routeForNotification = (notification, role) => {
  const relatedId = notification.relatedId
  if (!relatedId) return null
  switch (notification.type) {
    case NOTIFICATION_TYPES.BOOKING:
      if (role === ROLES.PROVIDER) return `/provider/bookings/${relatedId}`
      if (role === ROLES.CUSTOMER) return `/customer/bookings/${relatedId}`
      return null
    case NOTIFICATION_TYPES.CHAT:
      return role === ROLES.PROVIDER ? '/provider/chat' : '/customer/chat'
    case NOTIFICATION_TYPES.REVIEW:
      return role === ROLES.PROVIDER ? '/provider/reviews' : '/customer/reviews'
    default:
      return null
  }
}

const NotificationsPage = () => {
  const { profile, role } = useAuth()
  const uid = profile?.id
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  const { docs: notifications, loading } = useRealtimeCollection({
    collection: COLLECTIONS.NOTIFICATIONS,
    field: 'userId',
    value: uid,
    orderByField: 'createdAt',
    direction: 'desc',
  })

  const unread = notifications.filter((n) => !n.read).length

  const handleRead = async (notification) => {
    if (notification.read) return
    try {
      await markNotificationRead(notification.id)
    } catch {
      // Ignore mark-read failures — the badge just stays unread.
    }
  }

  const handleMarkAll = async () => {
    setBusy(true)
    try {
      await markAllNotificationsRead(uid)
      toast.success('All notifications marked as read.')
    } catch {
      toast.error('Failed to mark notifications as read.')
    } finally {
      setBusy(false)
    }
  }

  const openNotification = (notification) => {
    handleRead(notification)
    const route = routeForNotification(notification, role)
    if (route) {
      if (notification.type === NOTIFICATION_TYPES.CHAT) {
        navigate(route, { state: { openConversation: notification.relatedId } })
      } else {
        navigate(route)
      }
    }
  }

  const handleDelete = async (notification) => {
    try {
      await deleteNotification(notification.id)
      toast.success('Notification removed.')
    } catch {
      toast.error('Could not delete the notification.')
    }
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notifications</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Updates about your bookings, messages, reviews and account.
          </p>
        </div>
        {unread > 0 && (
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<CheckCheck className="h-4 w-4" />}
            loading={busy}
            onClick={handleMarkAll}
          >
            Mark all read
          </Button>
        )}
      </motion.div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>
              All notifications{' '}
              {unread > 0 && <span className="ml-1 text-xs font-semibold text-rose-500">({unread} unread)</span>}
            </CardTitle>
            <CardDescription>Your latest activity.</CardDescription>
          </div>
        </CardHeader>

        {loading ? (
          <BookingSkeleton count={4} />
        ) : notifications.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onOpen={openNotification}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Inbox}
            title="No notifications yet"
            description="Booking updates and service alerts will show up here."
          />
        )}
      </Card>
    </div>
  )
}

export default NotificationsPage
