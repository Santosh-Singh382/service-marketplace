// AdminServicesPage — moderate all service listings: search, filter, disable, delete.

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Briefcase, Eye, X, Trash2, Power, PowerOff } from 'lucide-react'
import toast from 'react-hot-toast'
import PageHeader from '../../components/admin/PageHeader'
import SearchBar from '../../components/SearchBar'
import FilterDropdown from '../../components/admin/FilterDropdown'
import DataTable from '../../components/admin/DataTable'
import ConfirmationModal from '../../components/admin/ConfirmationModal'
import StatusBadge from '../../components/admin/StatusBadge'
import Card from '../../components/common/Card'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { deleteService } from '../../services/serviceService'
import { setServiceStatus } from '../../services/adminService'
import { COLLECTIONS, SERVICE_STATUS, SERVICE_STATUS_LABELS } from '../../constants'
import { formatDate } from '../../utils'

const STATUS_TONES = {
  [SERVICE_STATUS.ACTIVE]: 'emerald',
  [SERVICE_STATUS.DRAFT]: 'amber',
  [SERVICE_STATUS.ARCHIVED]: 'slate',
}

const statusOptions = [
  { value: 'all', label: 'All statuses' },
  { value: SERVICE_STATUS.ACTIVE, label: 'Active' },
  { value: SERVICE_STATUS.DRAFT, label: 'Draft' },
  { value: SERVICE_STATUS.ARCHIVED, label: 'Archived' },
]

const currency = (value) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value) || 0)

const AdminServicesPage = () => {
  const { docs: services, loading, error } = useRealtimeCollection({ collection: COLLECTIONS.SERVICES })

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [actingOn, setActingOn] = useState(null)

  const categories = useMemo(() => {
    const set = new Set(services.map((s) => s.category).filter(Boolean))
    return [{ value: 'all', label: 'All categories' }, ...[...set].sort().map((c) => ({ value: c, label: c }))]
  }, [services])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return services.filter((s) => {
      const categoryOk = categoryFilter === 'all' || s.category === categoryFilter
      const statusOk = statusFilter === 'all' || s.status === statusFilter
      const searchOk =
        !term ||
        s.title?.toLowerCase().includes(term) ||
        s.providerName?.toLowerCase().includes(term) ||
        s.description?.toLowerCase().includes(term)
      return categoryOk && statusOk && searchOk
    })
  }, [services, search, categoryFilter, statusFilter])

  const handleToggleStatus = async (service) => {
    setActingOn(service.id)
    const next =
      service.status === SERVICE_STATUS.ACTIVE ? SERVICE_STATUS.ARCHIVED : SERVICE_STATUS.ACTIVE
    try {
      await setServiceStatus(service.id, next)
      toast.success(
        next === SERVICE_STATUS.ACTIVE
          ? `"${service.title}" enabled.`
          : `"${service.title}" disabled.`
      )
    } catch (err) {
      toast.error(err?.message || 'Failed to update service status.')
    } finally {
      setActingOn(null)
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    setActingOn(deleting.id)
    try {
      await deleteService(deleting.id)
      toast.success(`Deleted "${deleting.title}".`)
      setDeleting(null)
      if (selected?.id === deleting.id) setSelected(null)
    } catch (err) {
      toast.error(err?.message || 'Failed to delete service.')
    } finally {
      setActingOn(null)
    }
  }

  const columns = [
    {
      key: 'service',
      header: 'Service',
      render: (s) => (
        <div className="flex items-center gap-3">
          {s.images?.[0] ? (
            <img
              src={s.images[0]}
              alt={s.title}
              className="h-10 w-10 shrink-0 rounded-xl object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
              <Briefcase className="h-4 w-4" />
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-medium">{s.title || 'Untitled service'}</p>
            <p className="truncate text-xs text-slate-500">{s.providerName || '—'}</p>
          </div>
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (s) => s.category || '—' },
    { key: 'price', header: 'Price', render: (s) => <span className="font-semibold">{currency(s.price)}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (s) => (
        <StatusBadge value={s.status} label={SERVICE_STATUS_LABELS[s.status]} tone={STATUS_TONES[s.status] ?? 'slate'} />
      ),
    },
    { key: 'created', header: 'Published', render: (s) => formatDate(s.createdAt) },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Services"
        title="Service management"
        subtitle="Review, disable or remove service listings across the marketplace."
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search title, provider, description…"
          className="lg:max-w-sm"
        />
        <div className="flex flex-wrap gap-3">
          <FilterDropdown
            label="Category"
            options={categories}
            value={categoryFilter}
            onChange={setCategoryFilter}
            className="w-full sm:w-44"
          />
          <FilterDropdown
            label="Status"
            options={statusOptions}
            value={statusFilter}
            onChange={setStatusFilter}
            className="w-full sm:w-40"
          />
        </div>
      </div>

      <Card className="p-0">
        <DataTable
          columns={columns}
          data={filtered}
          loading={loading}
          error={error}
          emptyTitle="No services found"
          emptyDescription="Try a different search term or filter."
          emptyIcon={Briefcase}
          actions={(s) => {
            const isActive = s.status === SERVICE_STATUS.ACTIVE
            return (
              <>
                <button
                  type="button"
                  onClick={() => handleToggleStatus(s)}
                  disabled={actingOn === s.id}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold disabled:opacity-50 ${
                    isActive
                      ? 'text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-900/20'
                      : 'text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-900/20'
                  }`}
                >
                  {isActive ? (
                    <>
                      <PowerOff className="h-3.5 w-3.5" /> Disable
                    </>
                  ) : (
                    <>
                      <Power className="h-3.5 w-3.5" /> Enable
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(s)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Eye className="h-3.5 w-3.5" /> View
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(s)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-900/20"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </>
            )
          }}
        />
      </Card>

      {/* Service details modal */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6"
              role="dialog"
              aria-modal="true"
              onClick={() => setSelected(null)}
            >
              <div
                className="mx-auto my-4 w-full max-w-lg sm:my-8"
                onClick={(e) => e.stopPropagation()}
              >
                <Card className="h-auto min-h-fit overflow-visible p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {selected.images?.[0] ? (
                      <img
                        src={selected.images[0]}
                        alt={selected.title}
                        className="h-14 w-14 shrink-0 rounded-2xl object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                        <Briefcase className="h-6 w-6" />
                      </span>
                    )}
                    <div>
                      <p className="text-base font-semibold">{selected.title || 'Untitled service'}</p>
                      <p className="text-sm text-slate-500">{selected.providerName || '—'}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label="Close details"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <StatusBadge value={selected.status} label={SERVICE_STATUS_LABELS[selected.status]} tone={STATUS_TONES[selected.status]} />
                  <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {selected.category || 'No category'}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {selected.description || 'No description provided.'}
                </p>

                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    { label: 'Price', value: currency(selected.price) },
                    { label: 'Duration', value: selected.duration || '—' },
                    { label: 'Location', value: selected.location || '—' },
                    { label: 'Rating', value: Number(selected.rating) > 0 ? `${Number(selected.rating).toFixed(1)} ★` : 'New' },
                    { label: 'Reviews', value: selected.reviewCount ?? 0 },
                    { label: 'Published', value: formatDate(selected.createdAt) },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                      <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">{item.value}</dd>
                    </div>
                  ))}
                </dl>

                {selected.images?.length > 1 && (
                  <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                    {selected.images.slice(1).map((url) => (
                      <img
                        key={url}
                        src={url}
                        alt=""
                        className="h-16 w-16 shrink-0 rounded-xl object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ))}
                  </div>
                )}
              </Card>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete confirmation */}
      <ConfirmationModal
        open={!!deleting}
        title="Delete this service?"
        description={
          <>
            This permanently removes <span className="font-semibold text-slate-900 dark:text-white">{deleting?.title}</span>{' '}
            and its uploaded images. This action cannot be undone.
          </>
        }
        confirmLabel="Delete service"
        loading={actingOn === deleting?.id}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}

export default AdminServicesPage
