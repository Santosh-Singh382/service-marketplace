// FavoritesPage — customer's saved services. Pulls the service docs for every
// id in `profile.savedServices` and renders them in a grid with unsave hearts.

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import ServiceGrid from '../../components/ServiceGrid'
import EmptyState from '../../components/EmptyState'
import { getServiceById } from '../../services/serviceService'
import { isActiveServiceStatus } from '../../constants'

const FavoritesPage = () => {
  const { profile } = useAuth()
  const savedIds = useMemo(() => profile?.savedServices ?? [], [profile?.savedServices])
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)

  const savedKey = savedIds.join(',')
  const savedSet = useMemo(() => new Set(savedIds), [savedKey]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let mounted = true
    if (savedIds.length === 0) {
      setServices([])
      setLoading(false)
      return
    }
    setLoading(true)
    Promise.all(savedIds.map((id) => getServiceById(id).catch(() => null)))
      .then((docs) => {
        if (mounted) setServices(docs.filter(Boolean))
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedKey])

  const visible = services.filter((s) => savedSet.has(s.id) && isActiveServiceStatus(s.status))

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">
          Customer
        </p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Saved services</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Services you've hearted — tap the heart again to remove them.
        </p>
      </motion.div>

      <ServiceGrid
        services={visible}
        loading={loading}
        skeletonCount={3}
        emptyState={
          <EmptyState
            icon={Heart}
            title="Nothing saved yet"
            description="Tap the heart on any service to keep it here for later."
          />
        }
      />
    </div>
  )
}

export default FavoritesPage
