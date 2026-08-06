// Favorite provider service — the `favoriteProviders` collection.
// Each document links one customer to one provider: { customerId, providerId }.

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { COLLECTIONS } from '../constants'
import { getUserById } from './userService'
import { sortByField } from '../utils'

const favoritesRef = collection(db, COLLECTIONS.FAVORITE_PROVIDERS)

const mapDoc = (d) => ({ id: d.id, ...d.data() })

/** Add a provider to a customer's favorites (idempotent). */
export const addFavoriteProvider = async ({ customerId, providerId }) => {
  if (!customerId || !providerId) throw new Error('Customer and provider are required.')
  const existing = await getFavoriteProvider(customerId, providerId)
  if (existing) return existing
  const docRef = await addDoc(favoritesRef, {
    customerId,
    providerId,
    createdAt: serverTimestamp(),
  })
  return { id: docRef.id, customerId, providerId }
}

/** Remove a provider from a customer's favorites. */
export const removeFavoriteProvider = async ({ customerId, providerId }) => {
  const existing = await getFavoriteProvider(customerId, providerId)
  if (existing) await deleteDoc(doc(favoritesRef, existing.id))
  return !!existing
}

/** Find the favorite document for a customer + provider pair, if any. */
export const getFavoriteProvider = async (customerId, providerId) => {
  if (!customerId || !providerId) return null
  const q = query(
    favoritesRef,
    where('customerId', '==', customerId),
    where('providerId', '==', providerId)
  )
  const snapshot = await getDocs(q)
  return snapshot.empty ? null : mapDoc(snapshot.docs[0])
}

/** Fetch every favorite entry for a customer, newest first. */
export const getFavoriteProviders = async (customerId) => {
  if (!customerId) return []
  const q = query(favoritesRef, where('customerId', '==', customerId))
  const snapshot = await getDocs(q)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Fetch the full provider user documents for a customer's favorites. */
export const getFavoriteProviderUsers = async (customerId) => {
  const favorites = await getFavoriteProviders(customerId)
  const users = await Promise.all(
    favorites.map((f) => getUserById(f.providerId).catch(() => null))
  )
  return users
    .filter(Boolean)
    .map((user, index) => ({ favoriteId: favorites[index]?.id, ...user }))
}

/** Realtime subscription to a customer's favorite provider entries. */
export const listenFavoriteProviders = (customerId, callback) => {
  if (!customerId) {
    callback([])
    return () => {}
  }
  const q = query(favoritesRef, where('customerId', '==', customerId))
  return onSnapshot(
    q,
    (snapshot) => callback(sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')),
    (error) => {
      console.error('listenFavoriteProviders failed:', error)
      callback([])
    }
  )
}
