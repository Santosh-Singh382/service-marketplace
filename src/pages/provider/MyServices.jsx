// MyServices — provider's service management page: list, status toggle and delete.

import { useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import { Briefcase, Eye, ImageOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import EmptyState from '../../components/EmptyState'
import LoadingSpinner from '../../components/LoadingSpinner'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useDocs } from '../../hooks/useDocs'
import { useCollectionCounts } from '../../hooks/useCollectionCounts'
import { deleteService, updateService } from '../../services/serviceService'
import { COLLECTIONS, SERVICE_STATUS, SERVICE_STATUS_LABELS } from '../../constants'
import { cn } from '../../utils'
import { toast } from 'react-hot-toast'

const STATUS_STYLES = {
  [SERVICE_STATUS.ACTIVE]: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  [SERVICE_STATUS.DRAFT]: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  [SERVICE_STATUS.ARCHIVED]: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
}

const ServiceRow = ({ service, index, onToggleStatus, onDelete }) => {
  const cover = service.images?.[0]
  const [toggling, setToggling] = useState(false)

  const handleToggle = async () => {
    setToggling(true)
    try {
      const next =
        service.status === SERVICE_STATUS.ACTIVE ? SERVICE_STATUS.DRAFT : SERVICE_STATUS.ACTIVE
      await updateService(service.id, { status: next })
      toast.success(`Service ${next === SERVICE_STATUS.ACTIVE ? 'published' : 'set to draft'}.`)
      onToggleStatus()
    } catch (error) {
      toast.error(error?.message || 'Failed to update status.')
    } finally {
      setToggling(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-28 dark:bg-slate-800">
        {cover ? (
          <img src={cover} alt={service.title} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-slate-300 dark:text-slate-600">
            <ImageOff className="h-6 w-6" />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-semibold text-slate-900 dark:text-white">{service.title}</h3>
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-[10px] font-semibold',
              STATUS_STYLES[service.status] ?? STATUS_STYLES[SERVICE_STATUS.DRAFT]
            )}
          >
            {SERVICE_STATUS_LABELS[service.status]}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {service.category} · ${service.price}
        </p>
        <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
          {service.reviewCount ?? 0} review{(service.reviewCount ?? 0) === 1 ? '' : 's'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button as={Link} to={`/provider/services/${service.id}`} variant="secondary" size="sm" leftIcon={<Eye className="h-3.5 w-3.5" />}>
          View
        </Button>
        <Button as={Link} to={`/provider/services/edit/${service.id}`} variant="ghost" size="sm" leftIcon={<Pencil className="h-3.5 w-3.5" />}>
          Edit
        </Button>
        <Button
          variant="ghost"
          size="sm"
          loading={toggling}
          onClick={handleToggle}
          className="!px-2"
          title={service.status === SERVICE_STATUS.ACTIVE ? 'Move to draft' : 'Publish'}
        >
          {service.status === SERVICE_STATUS.ACTIVE ? 'Unpublish' : 'Publish'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(service)}
          className="!px-2 !text-rose-600 hover:!bg-rose-50 dark:hover:!bg-rose-900/20"
          title="Delete"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  )
}

const MyServices = () => {
  const { profile } = useAuth()
  const uid = profile?.id

  const { docs: services, loading, refetch } = useDocs({
    collection: COLLECTIONS.SERVICES,
    field: 'providerId',
    value: uid,
    orderByField: 'createdAt',
    direction: 'desc',
  })

  const { counts, loading: countsLoading } = useCollectionCounts([
    { key: 'active', collection: COLLECTIONS.SERVICES, field: 'providerId', value: uid, statusField: 'status', statusValue: SERVICE_STATUS.ACTIVE },
    { key: 'draft', collection: COLLECTIONS.SERVICES, field: 'providerId', value: uid, statusField: 'status', statusValue: SERVICE_STATUS.DRAFT },
  ])

  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = useCallback(async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await deleteService(toDelete.id)
      toast.success('Service deleted.')
      setToDelete(null)
      refetch()
    } catch (error) {
      toast.error(error?.message || 'Failed to delete service.')
    } finally {
      setDeleting(false)
    }
  }, [toDelete, refetch])

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My services</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create, publish and manage your listings.
          </p>
        </div>
        <Button as={Link} to="/provider/services/add" leftIcon={<Plus className="h-4 w-4" />}>
          Add service
        </Button>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total services</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {countsLoading ? '…' : services.length}
            </p>
          </div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
            <Briefcase className="h-5 w-5" />
          </span>
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Published</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {countsLoading ? '…' : counts.active ?? 0}
            </p>
          </div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300">
            <Eye className="h-5 w-5" />
          </span>
        </Card>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your services…" />
      ) : services.length > 0 ? (
        <div className="space-y-3">
          {services.map((service, index) => (
            <ServiceRow
              key={service.id}
              service={service}
              index={index}
              onToggleStatus={refetch}
              onDelete={setToDelete}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Briefcase}
          title="No services yet"
          description="Publish your first listing and start getting booked."
          action={
            <Button as={Link} to="/provider/services/add" leftIcon={<Plus className="h-4 w-4" />}>
              Add service
            </Button>
          }
        />
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Delete this service?"
        description={`"${toDelete?.title ?? ''}" and its images will be permanently removed.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}

export default MyServices
