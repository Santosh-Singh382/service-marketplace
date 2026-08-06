// useServiceById — fetches a single service document with loading/error state.

import { useCallback, useEffect, useState } from 'react'
import { getServiceById } from '../services/serviceService'

export const useServiceById = (id) => {
  const [service, setService] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refetch = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getServiceById(id)
      console.log('[useServiceById] requested id:', id, '| loaded doc id:', data?.id, '| status:', data?.status, '| service:', data)
      setService(data)
      setError(null)
    } catch (err) {
      console.error(`Failed to load service ${id || '(no id)'}:`, err)
      setService(null)
      setError(err)
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  useEffect(() => {
    refetch()
  }, [refetch])

  return { service, loading, error, refetch }
}
