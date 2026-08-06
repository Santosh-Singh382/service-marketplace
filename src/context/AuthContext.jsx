// Authentication Context — exposes the current user, profile, loading state
// and auth helpers to every component in the tree. It listens to Firebase's
// `onAuthStateChanged` so the session survives page refreshes (persistent login).

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase/firebase.config'
import {
  getUserDocument,
  loginWithEmail,
  loginWithGoogle,
  logout as logoutService,
  registerWithEmail,
  resetPassword as resetPasswordService,
} from '../services/auth.service'

const AuthContext = createContext(null)

/**
 * Provider — wraps the app and manages the auth lifecycle.
 *
 * Behaviour:
 *  - On mount, subscribes to `onAuthStateChanged`.
 *  - Whenever a Firebase user is found, fetches their Firestore profile.
 *  - Exposes `loading` (true while we're deciding) and `authReady` (true after
 *    the first auth event has fired, used by route guards).
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null) // Firebase user (uid, email, photoURL, ...)
  const [profile, setProfile] = useState(null) // Firestore profile (name, role, ...)
  const [loading, setLoading] = useState(true) // initial auth resolution
  const [authReady, setAuthReady] = useState(false) // first auth event fired
  const [error, setError] = useState(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
          })
          const firestoreProfile = await getUserDocument(firebaseUser.uid)
          // Blocked accounts are signed out so they can't use the app.
          if (firestoreProfile?.status === 'blocked') {
            await logout()
            setUser(null)
            setProfile(null)
          } else {
            setProfile(firestoreProfile)
          }
        } else {
          setUser(null)
          setProfile(null)
        }
      } catch (err) {
        console.error('Auth state error:', err)
        setError(err)
        setUser(null)
        setProfile(null)
      } finally {
        setLoading(false)
        setAuthReady(true)
      }
    })

    return () => unsubscribe()
  }, [])

  // Re-fetch the current user's Firestore profile so the whole tree reflects
  // changes made on edit pages (name, photo, provider fields, …).
  const refreshProfile = useCallback(async () => {
    if (!user?.uid) return null
    const next = await getUserDocument(user.uid)
    setProfile(next)
    return next
  }, [user])

  // Memoised context value so consumers don't re-render on every parent update.
  const value = useMemo(
    () => ({
      user,
      profile,
      role: profile?.role ?? null,
      loading,
      authReady,
      error,
      isAuthenticated: !!user,
      refreshProfile,
      register: registerWithEmail,
      login: loginWithEmail,
      loginWithGoogle,
      logout: logoutService,
      resetPassword: resetPasswordService,
    }),
    [user, profile, loading, authReady, error, refreshProfile]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Hook — `const { user, role } = useAuth()`. Throws if used outside provider. */
export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an <AuthProvider>.')
  }
  return ctx
}

export default AuthContext
