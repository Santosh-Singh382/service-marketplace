// AdminBookingsPage — view and inspect every booking on the platform.

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarCheck, Eye, X } from 'lucide-react'
import PageHeader from '../../components/admin/PageHeader'
import SearchBar from '../../components/SearchBar'
import FilterDropdown from '../../components/admin/FilterDropdown'
import DataTable from '../../components/admin/DataTable'
import StatusBadge from '../../components/admin/StatusBadge'
import Card from '../../components/common/Card'
import Avatar from '../../components/common/Avatar'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { BOOKING_STATUS, BOOKING_STATUS_LABELS, COLLECTIONS } from '../../constants'
import { formatDate } from '../../utils'

const STATUS_TONES = {
  [BOOKING_STATUS.PENDING]: 'amber',
  [BOOKING_STATUS.ACCEPTED]: 'sky',
  [BOOKING_STATUS.REJECTED]: 'rose',
  [BOOKING_STATUS.COMPLETED]: 'emerald',
  [BOOKING_STATUS.CANCELLED]: 'slate',
}

const statusOptions = [
  { value: 'all', label: 'All statuses' },
  ...Object.values(BOOKING_STATUS).map((status) => ({
    value: status,
    label: BOOKING_STATUS_LABELS[status],
  })),
]

const currency = (value) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value) || 0)

const AdminBookingsPage = () => {
  const { docs: bookings, loading, error } = useRealtimeCollection({ collection: COLLECTIONS.BOOKINGS })

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState(null)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return bookings.filter((b) => {
      const statusOk = statusFilter === 'all' || b.status === statusFilter
      const searchOk =
        !term ||
        b.serviceTitle?.toLowerCase().includes(term) ||
        b.customerName?.toLowerCase().includes(term) ||
        b.providerName?.toLowerCase().includes(term) ||
        b.bookingDate?.toLowerCase().includes(term)
      return statusOk && searchOk
    })
  }, [bookings, search, statusFilter])

  const columns = [
    {
      key: 'service',
      header: 'Service',
      render: (b) => (
        <div>
          <p className="font-medium">{b.serviceTitle || 'Untitled booking'}</p>
          <p className="text-xs text-slate-500">{b.id?.slice(0, 12)}…</p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (b) => (
        <div className="flex items-center gap-2">
          <Avatar name={b.customerName} size="sm" />
          <span className="truncate">{b.customerName || '—'}</span>
        </div>
      ),
    },
    {
      key: 'provider',
      header: 'Provider',
      render: (b) => <span className="text-slate-600 dark:text-slate-300">{b.providerName || '—'}</span>,
    },
    {
      key: 'when',
      header: 'When',
      render: (b) => (
        <div>
          <p className="font-medium">{b.bookingDate || '—'}</p>
          <p className="text-xs text-slate-500">{b.bookingTime || '—'}</p>
        </div>
      ),
    },
    { key: 'price', header: 'Price', render: (b) => <span className="font-semibold">{currency(b.price)}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (b) => (
        <StatusBadge value={b.status} label={BOOKING_STATUS_LABELS[b.status]} tone={STATUS_TONES[b.status]} />
      ),
    },
    { key: 'created', header: 'Placed', render: (b) => formatDate(b.createdAt) },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Bookings"
        title="Booking management"
        subtitle="Every booking request across the marketplace, in one place."
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search service, customer, provider, date…"
          className="lg:max-w-sm"
        />
        <FilterDropdown
          label="Status"
          options={statusOptions}
          value={statusFilter}
          onChange={setStatusFilter}
          className="w-full sm:w-44"
        />
      </div>

      <Card className="p-0">
        <DataTable
          columns={columns}
          data={filtered}
          loading={loading}
          error={error}
          emptyTitle="No bookings found"
          emptyDescription="Try a different search term or status filter."
          emptyIcon={CalendarCheck}
          actions={(b) => (
            <button
              type="button"
              onClick={() => setSelected(b)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Eye className="h-3.5 w-3.5" /> View
            </button>
          )}
        />
      </Card>

      {/* Booking details modal */}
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
                  <div>
                    <p className="text-base font-semibold">{selected.serviceTitle || 'Untitled booking'}</p>
                    <p className="text-sm text-slate-500">
                      Booking #{selected.id?.slice(0, 8)} · placed {formatDate(selected.createdAt)}
                    </p>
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

                <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/40">
                  <div className="flex items-center gap-3">
                    <Avatar name={selected.customerName} size="md" />
                    <div>
                      <p className="text-sm font-semibold">{selected.customerName || 'Customer'}</p>
                      <p className="text-xs text-slate-500">{selected.phone || '—'}</p>
                    </div>
                  </div>
                  <StatusBadge value={selected.status} label={BOOKING_STATUS_LABELS[selected.status]} tone={STATUS_TONES[selected.status]} />
                </div>

                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    { label: 'Provider', value: selected.providerName || '—' },
                    { label: 'Date', value: selected.bookingDate || '—' },
                    { label: 'Time', value: selected.bookingTime || '—' },
                    { label: 'Price', value: currency(selected.price) },
                    { label: 'Address', value: selected.address || '—' },
                    { label: 'Last updated', value: formatDate(selected.updatedAt) },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                      <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</dt>
                      <dd className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">{item.value}</dd>
                    </div>
                  ))}
                </dl>

                {selected.notes && (
                  <div className="mt-4 rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Notes</p>
                    <p className="mt-1 text-slate-600 dark:text-slate-300">{selected.notes}</p>
                  </div>
                )}
              </Card>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export default AdminBookingsPage
