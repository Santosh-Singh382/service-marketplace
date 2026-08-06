// useDocs — fetches a Firestore document list (optionally filtered) and exposes
// a refetch for after edits. Backs the "recent bookings / services" panels.

import { useCallback, useEffect, useState } from 'react'
import { listDocs } from '../services/analytics.service'

/**
 * @param {{ collection: string, field?: string, value?: any, orderByField?: string, direction?: 'asc'|'desc', limitCount?: number }} spec
 */
export const useDocs = (spec = {}) => {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refetch = useCallback(async () => {
    setLoading(true)
    try {
      const data = await listDocs(spec)
      setDocs(data)
      setError(null)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec?.collection, spec?.field, spec?.value, spec?.orderByField, spec?.direction, spec?.limitCount])

  useEffect(() => {
    refetch()
  }, [refetch])

  return { docs, loading, error, refetch }
}
