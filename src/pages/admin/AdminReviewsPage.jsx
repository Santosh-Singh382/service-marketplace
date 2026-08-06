// AdminReviewsPage — moderate customer reviews: search and delete.

import { useMemo, useState } from 'react'
import { Star, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import PageHeader from '../../components/admin/PageHeader'
import SearchBar from '../../components/SearchBar'
import DataTable from '../../components/admin/DataTable'
import ConfirmationModal from '../../components/admin/ConfirmationModal'
import RatingStars from '../../components/admin/RatingStars'
import Avatar from '../../components/common/Avatar'
import Card from '../../components/common/Card'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { deleteReview } from '../../services/reviewService'
import { COLLECTIONS } from '../../constants'
import { formatDate } from '../../utils'

const getText = (r) => r.text ?? r.comment ?? r.review ?? r.message ?? ''

const AdminReviewsPage = () => {
  const { docs: reviews, loading, error } = useRealtimeCollection({ collection: COLLECTIONS.REVIEWS })
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState(null)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return reviews.filter((r) => {
      if (!term) return true
      return (
        r.customerName?.toLowerCase().includes(term) ||
        r.providerName?.toLowerCase().includes(term) ||
        r.serviceTitle?.toLowerCase().includes(term) ||
        getText(r).toLowerCase().includes(term)
      )
    })
  }, [reviews, search])

  const handleDelete = async () => {
    if (!deleting) return
    try {
      await deleteReview(deleting.id)
      toast.success('Review deleted.')
      setDeleting(null)
    } catch (err) {
      toast.error(err?.message || 'Failed to delete review.')
    }
  }

  const columns = [
    {
      key: 'customer',
      header: 'Customer',
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.customerName} size="sm" />
          <span className="truncate font-medium">{r.customerName || '—'}</span>
        </div>
      ),
    },
    {
      key: 'provider',
      header: 'Provider',
      render: (r) => (
        <div className="min-w-0">
          <p className="truncate text-slate-600 dark:text-slate-300">{r.providerName || '—'}</p>
          {r.serviceTitle && <p className="truncate text-xs text-slate-500">{r.serviceTitle}</p>}
        </div>
      ),
    },
    {
      key: 'rating',
      header: 'Rating',
      render: (r) => (
        <span className="inline-flex items-center gap-1.5">
          <RatingStars value={r.rating} />
          <span className="text-xs font-semibold text-slate-500">{Number(r.rating) || 0}</span>
        </span>
      ),
    },
    {
      key: 'review',
      header: 'Review',
      render: (r) => (
        <p className="max-w-md truncate text-slate-600 dark:text-slate-300">{getText(r) || '—'}</p>
      ),
    },
    { key: 'created', header: 'Date', render: (r) => formatDate(r.createdAt) },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Reviews"
        title="Review management"
        subtitle="Read and moderate feedback left by customers."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search customer, provider, service, review…"
          className="sm:max-w-sm"
        />
        <p className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
          <Star className="h-4 w-4 text-amber-500" /> {filtered.length} review{filtered.length === 1 ? '' : 's'}
        </p>
      </div>

      <Card className="p-0">
        <DataTable
          columns={columns}
          data={filtered}
          loading={loading}
          error={error}
          emptyTitle="No reviews found"
          emptyDescription="Reviews appear here once customers rate completed bookings."
          emptyIcon={Star}
          actions={(r) => (
            <button
              type="button"
              onClick={() => setDeleting(r)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-900/20"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          )}
        />
      </Card>

      <ConfirmationModal
        open={!!deleting}
        title="Delete this review?"
        description="This permanently removes the review from the platform. This action cannot be undone."
        confirmLabel="Delete review"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}

export default AdminReviewsPage
