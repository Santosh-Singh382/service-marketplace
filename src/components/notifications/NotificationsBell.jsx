// NotificationsBell — bell button with unread badge and a dropdown of recent
// notifications. Used in the dashboard header for every role.

import { useEffect, useRef, useState } from 'react'
import { Bell } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import NotificationDropdown from './NotificationDropdown'
import { useAuth } from '../../context/AuthContext'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import {
  deleteNotification,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/notificationService'
import { COLLECTIONS, NOTIFICATION_TYPES, ROLES } from '../../constants'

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

const NotificationsBell = () => {
  const { profile, role } = useAuth()
  const uid = profile?.id
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef(null)

  const { docs: notifications, loading } = useRealtimeCollection({
    collection: COLLECTIONS.NOTIFICATIONS,
    field: 'userId',
    value: uid,
    orderByField: 'createdAt',
    direction: 'desc',
    limitCount: 8,
  })

  const unread = notifications.filter((n) => !n.read).length

  // Close on outside click.
  useEffect(() => {
    if (!open) return undefined
    const onClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead(uid).catch(() => {})
  }

  const handleOpenNotification = async (notification) => {
    if (!notification.read) await markNotificationRead(notification.id).catch(() => {})
    const route = routeForNotification(notification, role)
    if (route) {
      if (notification.type === NOTIFICATION_TYPES.CHAT) {
        navigate(route, { state: { openConversation: notification.relatedId } })
      } else {
        navigate(route)
      }
    }
    setOpen(false)
  }

  const handleDelete = async (notification) => {
    await deleteNotification(notification.id).catch(() => {})
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      <NotificationDropdown
        open={open}
        notifications={notifications}
        loading={loading}
        unread={unread}
        onMarkAllRead={handleMarkAllRead}
        onOpen={handleOpenNotification}
        onDelete={handleDelete}
        onClose={() => setOpen(false)}
      />
    </div>
  )
}

export default NotificationsBell
