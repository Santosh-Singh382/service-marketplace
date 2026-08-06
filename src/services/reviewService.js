// Review service — read/write access to the `reviews` collection.
// Customers write reviews after a completed booking (with optional photos);
// providers can reply to reviews; admins moderate (delete) inappropriate
// content. Enforcement lives in firestore.rules.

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
import { COLLECTIONS, NOTIFICATION_TYPES } from '../constants'
import { createNotification } from './notificationService'

const reviewsRef = collection(db, COLLECTIONS.REVIEWS)

const mapDoc = (d) => ({ id: d.id, ...d.data() })

/**
 * Create a review for a completed booking.
 * @param {{
 *   bookingId, serviceId, serviceTitle, providerId, customerId,
 *   customerName?, customerPhoto?, rating, comment?, images?
 * }} data
 */
export const createReview = async ({
  bookingId,
  serviceId,
  serviceTitle = '',
  providerId,
  customerId,
  customerName = '',
  customerPhoto = '',
  rating,
  comment = '',
  images = [],
}) => {
  if (!customerId) throw new Error('A customer is required to review.')
  if (!bookingId) throw new Error('A completed booking is required to review.')
  if (!serviceId || !providerId) throw new Error('A service and provider are required.')
  const score = Number(rating)
  if (!Number.isFinite(score) || score < 1 || score > 5) throw new Error('Rating must be between 1 and 5.')

  const now = serverTimestamp()
  const docRef = await addDoc(reviewsRef, {
    bookingId,
    serviceId,
    serviceTitle: serviceTitle ?? '',
    providerId,
    customerId,
    authorId: customerId,
    customerName: customerName ?? '',
    customerPhoto: customerPhoto ?? '',
    rating: score,
    comment: comment ?? '',
    images: Array.isArray(images) ? images : [],
    createdAt: now,
    updatedAt: now,
  })

  await createNotification({
    userId: providerId,
    title: 'New review',
    message: `${customerName || 'A customer'} left a ${score}-star review.`,
    type: NOTIFICATION_TYPES.REVIEW,
    relatedId: docRef.id,
  }).catch(() => {})

  return { id: docRef.id }
}

/** Update a customer's own review (rating, comment, images). */
export const updateReview = async (id, { rating, comment, images }) => {
  if (!id) throw new Error('Review id is required.')
  const patch = { updatedAt: serverTimestamp() }
  if (rating != null) {
    const score = Number(rating)
    if (!Number.isFinite(score) || score < 1 || score > 5) throw new Error('Rating must be between 1 and 5.')
    patch.rating = score
  }
  if (comment !== undefined) patch.comment = comment
  if (images !== undefined) patch.images = images
  await updateDoc(doc(reviewsRef, id), patch)
  return getReviewById(id)
}

/** Delete a review (author or admin moderation). */
export const deleteReview = async (id) => {
  if (!id) throw new Error('Review id is required.')
  await deleteDoc(doc(reviewsRef, id))
}

/**
 * Provider replies to a review. Also notifies the reviewing customer.
 * @param {string} reviewId
 * @param {{ text: string, providerId: string, providerName: string }} reply
 */
export const replyToReview = async (reviewId, { text, providerId = '', providerName = '' }) => {
  if (!reviewId) throw new Error('Review id is required.')
  if (!text?.trim()) throw new Error('A reply cannot be empty.')
  await updateDoc(doc(reviewsRef, reviewId), {
    providerReply: {
      text: text.trim(),
      providerId,
      providerName: providerName ?? '',
      repliedAt: serverTimestamp(),
    },
    updatedAt: serverTimestamp(),
  })
  const review = await getReviewById(reviewId)
  if (review?.customerId) {
    await createNotification({
      userId: review.customerId,
      title: 'Provider replied',
      message: `${providerName || 'The provider'} replied to your review.`,
      type: NOTIFICATION_TYPES.REVIEW,
      relatedId: reviewId,
    }).catch(() => {})
  }
  return getReviewById(reviewId)
}

/** Fetch every review, newest first (admin moderation). */
export const getAllReviews = async () => {
  const snapshot = await getDocs(reviewsRef)
  return snapshot.docs.map(mapDoc).sort(byCreatedDesc)
}

/** Fetch a single review by id. Returns `null` when it doesn't exist. */
export const getReviewById = async (id) => {
  if (!id) return null
  const snapshot = await getDoc(doc(reviewsRef, id))
  return snapshot.exists() ? mapDoc(snapshot) : null
}

/** Fetch all reviews for a provider's services, newest first. */
export const getReviewsForProvider = async (providerId) => {
  if (!providerId) return []
  const q = query(reviewsRef, where('providerId', '==', providerId))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(mapDoc).sort(byCreatedDesc)
}

/** Fetch all reviews for a service, newest first. */
export const getReviewsForService = async (serviceId) => {
  if (!serviceId) return []
  const q = query(reviewsRef, where('serviceId', '==', serviceId))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(mapDoc).sort(byCreatedDesc)
}

/** Fetch all reviews written by a customer, newest first. */
export const getReviewsByCustomer = async (customerId) => {
  if (!customerId) return []
  const q = query(reviewsRef, where('customerId', '==', customerId))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(mapDoc).sort(byCreatedDesc)
}

const byCreatedDesc = (a, b) => {
  const av = a.createdAt?.toMillis?.() ?? new Date(a.createdAt ?? 0).getTime()
  const bv = b.createdAt?.toMillis?.() ?? new Date(b.createdAt ?? 0).getTime()
  return bv - av
}
