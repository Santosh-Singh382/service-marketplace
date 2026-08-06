// Booking service — all Firestore read/write for the `bookings` collection.
// Status transitions are the single source of truth for the booking lifecycle:
//   pending -> accepted -> completed
//   pending -> rejected
//   pending/accepted -> cancelled (by customer)
// Each transition also raises an in-app notification for the other party.

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { BOOKING_STATUS, BOOKING_PRIORITY, COLLECTIONS, NOTIFICATION_TYPES } from '../constants'
import { createNotification } from './notificationService'
import { creditWallet } from './walletService'
import { sortByField } from '../utils'

const bookingsRef = collection(db, COLLECTIONS.BOOKINGS)

const mapDoc = (d) => ({ id: d.id, ...d.data() })

const toNumber = (value) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}

// Notifications are a best-effort side effect: the booking document is the
// source of truth, so a failed notification write must never fail the
// booking operation itself.
const notifySafe = (payload) => createNotification(payload).catch(() => {})

/**
 * Create a new booking request. Status always starts as `pending`.
 * @param {{
 *   serviceId: string,
 *   serviceTitle: string,
 *   providerId: string,
 *   providerName: string,
 *   customerId: string,
 *   customerName: string,
 *   bookingDate: string,
 *   bookingTime: string,
 *   address: string,
 *   phone: string,
 *   notes?: string,
 *   price?: number,
 *   priority?: 'normal'|'emergency',
 *   location?: { lat: number, lng: number, address?: string } | null,
 * }} data
 * @returns {Promise<{ id: string }>}
 */
export const createBooking = async (data) => {
  if (!data.customerId) throw new Error('A customer is required to book a service.')
  if (!data.serviceId) throw new Error('A service is required to book.')
  if (!data.providerId) throw new Error('A provider is required to book.')
  if (!data.bookingDate) throw new Error('Please choose a booking date.')
  if (!data.bookingTime) throw new Error('Please choose a booking time.')
  if (!data.address) throw new Error('Please provide an address.')
  if (!data.phone) throw new Error('Please provide a contact number.')

  const isEmergency = data.priority === BOOKING_PRIORITY.EMERGENCY
  const now = serverTimestamp()
  const docRef = await addDoc(bookingsRef, {
    serviceId: data.serviceId,
    serviceTitle: data.serviceTitle ?? '',
    providerId: data.providerId,
    providerName: data.providerName ?? '',
    customerId: data.customerId,
    customerName: data.customerName ?? '',
    bookingDate: data.bookingDate,
    bookingTime: data.bookingTime,
    address: data.address,
    phone: data.phone,
    notes: data.notes ?? '',
    price: toNumber(data.price),
    priority: isEmergency ? BOOKING_PRIORITY.EMERGENCY : BOOKING_PRIORITY.NORMAL,
    isEmergency,
    location: data.location ?? null,
    status: BOOKING_STATUS.PENDING,
    createdAt: now,
    updatedAt: now,
  })

  await notifySafe({
    userId: data.providerId,
    title: isEmergency ? '🚨 Emergency booking request' : 'New booking request',
    message: isEmergency
      ? `${data.customerName || 'A customer'} needs ${data.serviceTitle || 'help'} URGENTLY at ${data.address || 'their location'}.`
      : `${data.customerName || 'A customer'} booked "${data.serviceTitle || 'your service'}" for ${data.bookingDate} at ${data.bookingTime}.`,
    type: isEmergency ? NOTIFICATION_TYPES.EMERGENCY : 'booking',
    relatedId: docRef.id,
  })

  return { id: docRef.id }
}

/** Fetch every booking placed by a customer, newest first. */
export const getCustomerBookings = async (customerId) => {
  if (!customerId) return []
  const q = query(bookingsRef, where('customerId', '==', customerId))
  const snapshot = await getDocs(q)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Fetch every booking for a provider's services, newest first. */
export const getProviderBookings = async (providerId) => {
  if (!providerId) return []
  const q = query(bookingsRef, where('providerId', '==', providerId))
  const snapshot = await getDocs(q)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Fetch a single booking by id. Returns `null` when it doesn't exist. */
export const getBookingById = async (id) => {
  if (!id) return null
  const snapshot = await getDoc(doc(bookingsRef, id))
  return snapshot.exists() ? mapDoc(snapshot) : null
}

/**
 * Transition a booking to a new status and raise the matching notification.
 * Providers can move bookings through the lifecycle; customers may cancel.
 * @param {string} id
 * @param {'pending'|'accepted'|'rejected'|'completed'|'cancelled'} status
 */
export const updateBookingStatus = async (id, status) => {
  if (!id) throw new Error('Booking id is required.')
  const booking = await getBookingById(id)
  if (!booking) throw new Error('Booking not found.')

  await updateDoc(doc(bookingsRef, id), {
    status,
    updatedAt: serverTimestamp(),
  })

  if (status === BOOKING_STATUS.ACCEPTED) {
    await notifySafe({
      userId: booking.customerId,
      title: 'Booking accepted',
      message: `${booking.providerName || 'Your service provider'} accepted your booking for "${booking.serviceTitle}" on ${booking.bookingDate}.`,
      type: 'booking',
      relatedId: id,
    })
  } else if (status === BOOKING_STATUS.REJECTED) {
    await notifySafe({
      userId: booking.customerId,
      title: 'Booking rejected',
      message: `Your booking for "${booking.serviceTitle}" on ${booking.bookingDate} was not accepted.`,
      type: 'booking',
      relatedId: id,
    })
  } else if (status === BOOKING_STATUS.COMPLETED) {
    await notifySafe({
      userId: booking.customerId,
      title: 'Service completed',
      message: `"${booking.serviceTitle}" has been marked complete. Thanks for using ServiceHub!`,
      type: 'booking',
      relatedId: id,
    })
    // Credit the provider's wallet with the booking value.
    await creditWallet(
      booking.providerId,
      Number(booking.price) || 0,
      `Earnings from "${booking.serviceTitle || 'a booking'}"`,
      id
    ).catch((error) => console.error('Failed to credit provider wallet:', error))
    await notifySafe({
      userId: booking.providerId,
      title: 'Payment received',
      message: `Your wallet was credited for "${booking.serviceTitle}" (${booking.bookingDate}).`,
      type: NOTIFICATION_TYPES.PAYMENT,
      relatedId: id,
    })
  }

  return getBookingById(id)
}

/**
 * Cancel a booking (customer action). Also notifies the provider.
 * @param {string} id
 */
export const cancelBooking = async (id) => {
  if (!id) throw new Error('Booking id is required.')
  const booking = await getBookingById(id)
  if (!booking) throw new Error('Booking not found.')

  await updateDoc(doc(bookingsRef, id), {
    status: BOOKING_STATUS.CANCELLED,
    updatedAt: serverTimestamp(),
  })

  await notifySafe({
    userId: booking.providerId,
    title: 'Booking cancelled',
    message: `${booking.customerName || 'A customer'} cancelled "${booking.serviceTitle}" on ${booking.bookingDate}.`,
    type: 'booking',
    relatedId: id,
  })

  return getBookingById(id)
}

/**
 * Reschedule a booking (customer action). Pending and accepted bookings can
 * be moved to a new date/time. Accepted bookings fall back to `pending` so
 * the provider re-confirms the new slot; both sides are notified.
 * @param {string} id
 * @param {{ bookingDate: string, bookingTime: string, address?: string, notes?: string }} data
 */
export const rescheduleBooking = async (id, data) => {
  if (!id) throw new Error('Booking id is required.')
  const booking = await getBookingById(id)
  if (!booking) throw new Error('Booking not found.')
  if (booking.status !== BOOKING_STATUS.PENDING && booking.status !== BOOKING_STATUS.ACCEPTED) {
    throw new Error('Only pending or accepted bookings can be rescheduled.')
  }
  if (!data?.bookingDate) throw new Error('Please choose a new date.')
  if (!data?.bookingTime) throw new Error('Please choose a new time.')
  if (!data?.address) throw new Error('Please provide an address.')

  const status =
    booking.status === BOOKING_STATUS.ACCEPTED ? BOOKING_STATUS.PENDING : booking.status

  await updateDoc(doc(bookingsRef, id), {
    bookingDate: data.bookingDate,
    bookingTime: data.bookingTime,
    address: data.address,
    notes: data.notes ?? '',
    status,
    updatedAt: serverTimestamp(),
  })

  await notifySafe({
    userId: booking.providerId,
    title: 'Booking rescheduled',
    message: `${booking.customerName || 'A customer'} rescheduled "${booking.serviceTitle}" to ${data.bookingDate} at ${data.bookingTime}.`,
    type: 'booking',
    relatedId: id,
  })

  return getBookingById(id)
}

/** Delete a booking document (admin cleanup only). */
export const deleteBooking = async (id) => {
  if (!id) throw new Error('Booking id is required.')
  await deleteDoc(doc(bookingsRef, id))
}
