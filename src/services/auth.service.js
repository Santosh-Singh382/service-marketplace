// Auth service — thin wrapper around Firebase Auth + Firestore.
// All authentication flows (register, login, Google, logout, password reset)
// funnel through this file so callers don't import Firebase directly.

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase/firebase.config'

// Users collection reference — kept in one place to avoid magic strings.
const USERS_COLLECTION = 'users'

/**
 * Create a Firestore user document using uid as the document id.
 * Stores: uid, name, email, role, photoURL, createdAt + Phase 2 profile fields.
 */
const createUserDocument = async (firebaseUser, additionalData = {}) => {
  if (!firebaseUser) return null

  const userRef = doc(db, USERS_COLLECTION, firebaseUser.uid)
  const snapshot = await getDoc(userRef)

  // Skip creation if a profile already exists (e.g. Google sign-in repeat).
  if (!snapshot.exists()) {
    const { email, displayName, photoURL } = firebaseUser
    const createdAt = serverTimestamp()

    try {
      await setDoc(userRef, {
        uid: firebaseUser.uid,
        name: additionalData.name ?? displayName ?? email?.split('@')[0] ?? 'User',
        email: email ?? '',
        role: additionalData.role ?? 'customer',
        photoURL: photoURL ?? '',
        phone: '',
        address: '',
        city: '',
        // Every account starts active + with no saved services.
        status: 'active',
        savedServices: [],
        createdAt,
        updatedAt: createdAt,
        // Providers start with empty business fields + a pending verification.
        ...(additionalData.role === 'provider' && {
          businessName: '',
          category: '',
          skills: [],
          experience: '',
          description: '',
          serviceArea: [],
          availability: '',
          portfolio: [],
          certificates: [],
          bankName: '',
          accountHolder: '',
          accountNumber: '',
          routingNumber: '',
          verificationStatus: 'pending',
        }),
        ...additionalData,
      })
    } catch (error) {
      console.error('Error creating user document:', error)
      throw error
    }
  }

  return getUserDocument(firebaseUser.uid)
}

/**
 * Fetch a user's Firestore profile by uid.
 * Returns `null` if no document exists.
 */
export const getUserDocument = async (uid) => {
  if (!uid) return null
  const userRef = doc(db, USERS_COLLECTION, uid)
  const snapshot = await getDoc(userRef)
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
}

/**
 * Register a new user with email + password and create their Firestore profile.
 * Default role is `customer` — providers/admins are created by an admin later.
 */
export const registerWithEmail = async ({ name, email, password, role = 'customer' }) => {
  const credential = await createUserWithEmailAndPassword(auth, email, password)
  const { user } = credential

  // Sync the Firebase display name so the next sign-in is consistent.
  if (name) {
    await updateProfile(user, { displayName: name })
  }

  return createUserDocument(user, { name, role })
}

/** Throw if the given profile is a blocked account. */
const assertNotBlocked = (profile) => {
  if (profile && profile.status === 'blocked') {
    const error = new Error('This account has been blocked. Contact support for help.')
    error.code = 'auth/account-blocked'
    throw error
  }
}

/** Sign in with email + password. Returns the user's Firestore profile. */
export const loginWithEmail = async ({ email, password }) => {
  const credential = await signInWithEmailAndPassword(auth, email, password)
  const profile = await getUserDocument(credential.user.uid)
  assertNotBlocked(profile)
  return profile
}

/** Sign in with Google. Creates the profile on first sign-in. */
export const loginWithGoogle = async () => {
  const credential = await signInWithPopup(auth)
  const profile = await createUserDocument(credential.user)
  if (profile?.status === 'blocked') {
    await signOut(auth)
    assertNotBlocked(profile)
  }
  return profile
}

/** Send a password-reset email. */
export const resetPassword = async (email) => {
  return sendPasswordResetEmail(auth, email)
}

/** Sign the current user out. */
export const logout = async () => {
  await signOut(auth)
}
