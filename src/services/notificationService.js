// Notification service — in-app notifications for the `notifications` collection.
// Users only ever read/write their own notifications (enforced in rules); the
// booking service raises notifications when bookings change state.

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { COLLECTIONS } from '../constants'
import { sortByField } from '../utils'

const notificationsRef = collection(db, COLLECTIONS.NOTIFICATIONS)

const mapDoc = (d) => ({ id: d.id, ...d.data() })

/**
 * Create a notification for a user.
 * @param {{ userId: string, title: string, message: string, type: string, relatedId?: string }} data
 */
export const createNotification = async ({ userId, title, message, type = 'system', relatedId = null }) => {
  if (!userId) return
  await addDoc(notificationsRef, {
    userId,
    title,
    message,
    type,
    relatedId,
    read: false,
    createdAt: serverTimestamp(),
  })
}

/** Fetch a user's notifications, newest first. */
export const getNotifications = async (userId) => {
  if (!userId) return []
  const q = query(notificationsRef, where('userId', '==', userId))
  const snapshot = await getDocs(q)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Mark a single notification as read. */
export const markNotificationRead = async (id) => {
  if (!id) return
  await updateDoc(doc(notificationsRef, id), { read: true })
}

/** Mark every notification for a user as read. */
export const markAllNotificationsRead = async (userId) => {
  if (!userId) return
  const notifications = await getNotifications(userId)
  await Promise.all(
    notifications
      .filter((n) => !n.read)
      .map((n) => updateDoc(doc(notificationsRef, n.id), { read: true }))
  )
}

/** Delete a single notification (users can clear their own). */
export const deleteNotification = async (id) => {
  if (!id) return
  await deleteDoc(doc(notificationsRef, id))
}
