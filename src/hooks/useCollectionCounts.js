// useCollectionCounts — runs several Firestore queries in parallel and returns
// an object keyed by each spec's `key`. Used by role dashboards.

import { useEffect, useState } from 'react'
import { countDocs, sumDocs } from '../services/analytics.service'

/**
 * @param {{ key: string, collection: string, field?: string, value?: any, statusField?: string, statusValue?: any, type?: 'count'|'sum', sumField?: string }[]} specs
 */
export const useCollectionCounts = (specs = []) => {
  const [counts, setCounts] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    setLoading(true)

    Promise.all(specs.map((spec) => (spec.type === 'sum' ? sumDocs(spec) : countDocs(spec))))
      .then((values) => {
        if (!mounted) return
        const next = {}
        specs.forEach((spec, index) => {
          next[spec.key] = values[index]
        })
        setCounts(next)
      })
      .catch(() => {
        // Swallow query errors — dashboards degrade to zero counts.
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })

    return () => {
      mounted = false
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return { counts, loading }
}
