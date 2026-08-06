// Presence service — lightweight online/offline status using a heartbeat on
// the user's own profile document. Cloud Firestore has no onDisconnect, so a
// user is considered "online" while their `lastActive` heartbeat is fresh.
//
//   users/{uid} -> { ..., lastActive: Timestamp }

import { doc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { COLLECTIONS } from '../constants'

const ONLINE_WINDOW_MS = 2 * 60 * 1000

/** Stamp `lastActive` on the current user's profile. */
export const heartbeat = async (uid) => {
  if (!uid) return
  await updateDoc(doc(db, COLLECTIONS.USERS, uid), { lastActive: serverTimestamp() }).catch(
    () => {}
  )
}

/** True when `lastActive` is within the online window of `now`. */
export const isOnline = (user, now = Date.now()) => {
  const raw = user?.lastActive
  if (!raw) return false
  const ts = raw?.toMillis ? raw.toMillis() : new Date(raw).getTime()
  if (Number.isNaN(ts)) return false
  return now - ts < ONLINE_WINDOW_MS
}

/**
 * Start a presence heartbeat for `uid` every `intervalMs` and return a stop
 * function. Call it when a page requiring presence mounts.
 */
export const startHeartbeat = (uid, intervalMs = 30_000) => {
  if (!uid) return () => {}
  heartbeat(uid)
  const timer = setInterval(() => heartbeat(uid), intervalMs)
  return () => clearInterval(timer)
}
