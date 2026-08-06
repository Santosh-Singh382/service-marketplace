// CompletedBookings — provider's finished jobs with earnings summary.

import { motion } from 'framer-motion'
import { ArrowLeft, PackageCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/common/Card'
import BookingCard from '../../components/BookingCard'
import BookingSkeleton from '../../components/BookingSkeleton'
import BookingStatus from '../../components/BookingStatus'
import EmptyState from '../../components/EmptyState'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { BOOKING_STATUS, COLLECTIONS } from '../../constants'

const CompletedBookings = () => {
  const { profile } = useAuth()
  const uid = profile?.id

  const { docs: bookings, loading } = useRealtimeCollection({
    collection: COLLECTIONS.BOOKINGS,
    field: 'providerId',
    value: uid,
    orderByField: 'createdAt',
    direction: 'desc',
  })

  const completed = bookings.filter((b) => b.status === BOOKING_STATUS.COMPLETED)
  const earnings = completed.reduce((sum, b) => sum + (Number(b.price) || 0), 0)

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <Link
            to="/provider/bookings"
            className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" /> Back to booking requests
          </Link>
          <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">Completed bookings</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Jobs you've finished, with a running earnings total.
          </p>
        </div>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Completed jobs</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{completed.length}</p>
          </div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300">
            <PackageCheck className="h-5 w-5" />
          </span>
        </Card>
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total earnings</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-300">
              ${earnings.toLocaleString()}
            </p>
          </div>
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
            <PackageCheck className="h-5 w-5" />
          </span>
        </Card>
      </div>

      {loading ? (
        <BookingSkeleton count={3} />
      ) : completed.length > 0 ? (
        <div className="space-y-3">
          {completed.map((booking, index) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              party="provider"
              index={index}
              to={`/provider/bookings/${booking.id}`}
              actions={<BookingStatus status={booking.status} />}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={PackageCheck}
          title="No completed jobs yet"
          description="Mark accepted bookings as complete and they'll be listed here."
        />
      )}
    </div>
  )
}

export default CompletedBookings
