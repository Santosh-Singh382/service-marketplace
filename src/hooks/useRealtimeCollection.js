// useRealtimeCollection — subscribes to a Firestore query via onSnapshot.
// Documents stream in automatically whenever the underlying data changes.
// Sorting/limiting happen client-side so a `where` + ordering never requires
// a composite index (which would make the whole query fail without one).

import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { sortByField } from '../utils'

const mapDoc = (d) => ({ id: d.id, ...d.data() })

/**
 * @param {{
 *   collection: string,
 *   field?: string,
 *   value?: any,
 *   orderByField?: string,
 *   direction?: 'asc'|'desc',
 *   limitCount?: number,
 * } | null} spec Passing `null` (or a missing value) disables the listener.
 */
export const useRealtimeCollection = (spec = null) => {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!spec || !spec.collection || (spec.field && (spec.value === undefined || spec.value === null))) {
      setLoading(false)
      return undefined
    }

    setLoading(true)
    let q = collection(db, spec.collection)
    if (spec.field) q = query(q, where(spec.field, '==', spec.value))

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        let next = snapshot.docs.map(mapDoc)
        if (spec.orderByField) next = sortByField(next, spec.orderByField, spec.direction ?? 'desc')
        if (spec.limitCount) next = next.slice(0, spec.limitCount)
        setDocs(next)
        setError(null)
        setLoading(false)
      },
      (err) => {
        setError(err)
        setLoading(false)
      }
    )

    return unsubscribe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec?.collection, spec?.field, spec?.value, spec?.orderByField, spec?.direction, spec?.limitCount])

  return { docs, loading, error }
}
