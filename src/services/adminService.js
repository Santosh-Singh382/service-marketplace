// Admin service — platform-wide reads and moderation writes used by the admin
// panel. Kept separate from the domain services so admin-only logic has one
// home; mutations reuse the existing domain services where possible.
// Note: admin screens read collections through `useRealtimeCollection` so they
// stay live; this service only hosts admin mutations and platform settings.

import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { COLLECTIONS, SETTINGS_DOC } from '../constants'

/**
 * Enable or disable a service listing (admin).
 * Disabling archives the listing so it disappears from the public marketplace.
 * @param {string} id
 * @param {'active'|'draft'|'archived'} status
 */
export const setServiceStatus = async (id, status) => {
  if (!id) throw new Error('Service id is required.')
  await updateDoc(doc(db, COLLECTIONS.SERVICES, id), {
    status,
    updatedAt: serverTimestamp(),
  })
}

/**
 * Fetch the platform settings document.
 * Returns sensible defaults when the document has not been created yet.
 */
export const getPlatformSettings = async () => {
  const snapshot = await getDoc(doc(db, COLLECTIONS.SETTINGS, SETTINGS_DOC))
  return {
    id: SETTINGS_DOC,
    siteName: 'ServiceHub',
    supportEmail: 'support@servicehub.app',
    tagline: 'Local services, booked in minutes.',
    ...(snapshot.exists() ? snapshot.data() : {}),
  }
}

/** Persist platform settings (admin). */
export const savePlatformSettings = async (data = {}) => {
  await setDoc(
    doc(db, COLLECTIONS.SETTINGS, SETTINGS_DOC),
    {
      ...data,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  )
  return getPlatformSettings()
}
