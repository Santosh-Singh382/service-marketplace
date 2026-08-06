// useRealtimeDoc — subscribes to a single Firestore document via onSnapshot.
// Keeps booking details pages in sync with status changes from other users.

import { useEffect, useState } from 'react'
import { doc, onSnapshot } from 'firebase/firestore'
import { db } from '../firebase/firebase.config'

/**
 * @param {string} collectionPath Collection name, e.g. 'bookings'.
 * @param {string|null} id Document id. `null`/empty disables the listener.
 */
export const useRealtimeDoc = (collectionPath, id) => {
  const [docData, setDocData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!collectionPath || !id) {
      setDocData(null)
      setLoading(false)
      return undefined
    }

    setLoading(true)
    const unsubscribe = onSnapshot(
      doc(db, collectionPath, id),
      (snapshot) => {
        setDocData(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null)
        setError(null)
        setLoading(false)
      },
      (err) => {
        setError(err)
        setLoading(false)
      }
    )

    return unsubscribe
  }, [collectionPath, id])

  return { docData, loading, error }
}
