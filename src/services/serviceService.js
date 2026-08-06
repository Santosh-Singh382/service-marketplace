// Service service — all Firestore read/write for the `services` collection.
// Public reads are limited to active listings; provider mutations are
// owner-scoped by the caller (see firestore.rules for the enforcement).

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
import { ACTIVE_SERVICE_STATUSES, COLLECTIONS, isActiveServiceStatus, SERVICE_STATUS } from '../constants'
import { deleteFile } from './uploadService'
import { sortByField } from '../utils'

const servicesRef = collection(db, COLLECTIONS.SERVICES)

const mapDoc = (d) => ({ id: d.id, ...d.data() })

const toNumber = (value) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}

/**
 * Create a new service listing. Auto-generates the document id.
 * @returns {Promise<{ id: string }>}
 */
export const createService = async (data) => {
  const now = serverTimestamp()
  const docRef = await addDoc(servicesRef, {
    providerId: data.providerId,
    providerName: data.providerName ?? '',
    title: data.title,
    category: data.category,
    description: data.description,
    price: toNumber(data.price),
    duration: data.duration,
    location: data.location,
    images: Array.isArray(data.images) ? data.images : [],
    availability: data.availability ?? '',
    status: data.status ?? SERVICE_STATUS.ACTIVE,
    rating: data.rating ?? 0,
    reviewCount: data.reviewCount ?? 0,
    createdAt: now,
    updatedAt: now,
  })
  return { id: docRef.id }
}

/** Fetch every active listing, newest first (public marketplace). */
export const getAllServices = async () => {
  const q = query(servicesRef, where('status', 'in', [...ACTIVE_SERVICE_STATUSES]))
  const snapshot = await getDocs(q)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Fetch every listing owned by a provider (including drafts/archived). */
export const getProviderServices = async (providerId) => {
  if (!providerId) return []
  const q = query(servicesRef, where('providerId', '==', providerId))
  const snapshot = await getDocs(q)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Fetch active listings for one provider (public provider page). */
export const getActiveServicesByProvider = async (providerId) => {
  if (!providerId) return []
  const q = query(servicesRef, where('providerId', '==', providerId))
  const snapshot = await getDocs(q)
  const active = snapshot.docs.map(mapDoc).filter((s) => isActiveServiceStatus(s.status))
  return sortByField(active, 'createdAt', 'desc')
}

/** Fetch a single service by id. Returns `null` when it doesn't exist. */
export const getServiceById = async (id) => {
  if (!id) return null
  const snapshot = await getDoc(doc(servicesRef, id))
  return snapshot.exists() ? mapDoc(snapshot) : null
}

/** Update any fields on a service. Always stamps `updatedAt`. */
export const updateService = async (id, data) => {
  const clean = { ...data, updatedAt: serverTimestamp() }
  await updateDoc(doc(servicesRef, id), clean)
  return getServiceById(id)
}

/** Delete a service and its stored images. */
export const deleteService = async (id) => {
  const service = await getServiceById(id)
  if (service?.images?.length) {
    await Promise.all(service.images.map((url) => deleteFile(url).catch(() => {})))
  }
  await deleteDoc(doc(servicesRef, id))
}
