// useDashboardData — fetches the admin dashboard analytics snapshot, supports
// a manual refresh and an automatic 30-second refresh, and surfaces loading,
// refreshing and error states plus a "last updated" timestamp.
//
// The last successful snapshot is also written to the `dashboard-analytics`
// cache doc so reports and future sessions share one durable source.

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  fetchDashboardData,
  readDashboardCache,
  writeDashboardCache,
} from '../services/analytics.aggregation'

export const AUTO_REFRESH_MS = 30_000

const useDashboardData = ({ autoRefresh = true } = {}) => {
  const [snapshot, setSnapshot] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setRefreshing(true)
    try {
      const next = await fetchDashboardData()
      if (!mountedRef.current) return
      setSnapshot(next)
      setLastUpdated(new Date())
      setError(null)
      writeDashboardCache(next).catch(() => {})
    } catch (err) {
      if (!mountedRef.current) return
      setError(err?.message || 'Failed to load dashboard analytics.')
    } finally {
      if (mountedRef.current && !silent) setRefreshing(false)
      if (mountedRef.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const boot = async () => {
      try {
        const cached = await readDashboardCache()
        if (!active) return
        if (cached?.updatedAt) setLastUpdated(cached.updatedAt.toDate ? cached.updatedAt.toDate() : new Date(cached.updatedAt))
      } catch {
        // Cache read is best-effort; fall through to a fresh fetch.
      }
      if (!active) return
      await refresh()
    }
    boot()

    let interval
    if (autoRefresh) {
      interval = window.setInterval(() => refresh({ silent: true }), AUTO_REFRESH_MS)
    }
    return () => {
      active = false
      if (interval) window.clearInterval(interval)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh])

  return {
    snapshot,
    lastUpdated,
    loading,
    refreshing,
    error,
    refresh,
  }
}

export default useDashboardData
