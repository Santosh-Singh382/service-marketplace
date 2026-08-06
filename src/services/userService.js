// User service — all Firestore read/write for the `users` collection.
// Kept separate from the auth service so profile management has one home.

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { COLLECTIONS } from '../constants'

const usersRef = collection(db, COLLECTIONS.USERS)

/**
 * Fetch a single user profile document by uid.
 * Returns `null` when no document exists.
 */
export const getUserById = async (uid) => {
  if (!uid) return null
  const snapshot = await getDoc(doc(usersRef, uid))
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
}

/**
 * Create a user document (used by the profile-creation flow).
 * Merges the provided data over sensible defaults.
 */
export const createUserProfile = async (uid, data = {}) => {
  const now = serverTimestamp()
  await setDoc(
    doc(usersRef, uid),
    {
      uid,
      role: 'customer',
      name: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      photoURL: '',
      createdAt: now,
      updatedAt: now,
      ...data,
    },
    { merge: true }
  )
  return getUserById(uid)
}

/**
 * Update a user profile document. Always stamps `updatedAt` so lists can
 * sort by "recently updated". Returns the refreshed document.
 */
export const updateUserProfile = async (uid, data = {}) => {
  if (!uid) throw new Error('User id is required to update a profile.')
  const userRef = doc(usersRef, uid)
  await updateDoc(userRef, { ...data, updatedAt: serverTimestamp() })
  return getUserById(uid)
}

/** Fetch every user document (admin). */
export const getAllUsers = async () => {
  const snapshot = await getDocs(usersRef)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/** Fetch users filtered by role (admin). */
export const getUsersByRole = async (role) => {
  const q = query(usersRef, where('role', '==', role))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/** Fetch the most recently created users (admin dashboard). */
export const getRecentUsers = async (count = 8) => {
  const q = query(usersRef, orderBy('createdAt', 'desc'), limit(count))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
}

/** Delete a user document by uid (admin). */
export const deleteUserById = async (uid) => {
  if (!uid) throw new Error('User id is required to delete a profile.')
  await deleteDoc(doc(usersRef, uid))
}

/** Block or unblock an account (admin). Blocked users can't sign in. */
export const setUserStatus = async (uid, status) => {
  if (!uid) throw new Error('User id is required.')
  return updateUserProfile(uid, { status })
}

/** Approve or reject a provider's verification (admin). */
export const verifyProvider = async (uid, verificationStatus) => {
  if (!uid) throw new Error('User id is required.')
  return updateUserProfile(uid, { verificationStatus })
}

/** Total number of user documents. */
export const countAllUsers = async () => {
  const snapshot = await getDocs(usersRef)
  return snapshot.size
}

/** Number of users with a given role. */
export const countUsersByRole = async (role) => {
  const q = query(usersRef, where('role', '==', role))
  const snapshot = await getDocs(q)
  return snapshot.size
}
