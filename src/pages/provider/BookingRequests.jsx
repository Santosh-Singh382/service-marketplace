// BookingRequests — provider's booking dashboard. Pending requests can be
// accepted or rejected; accepted jobs can be marked complete. Realtime updates.

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Inbox } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import Button from '../../components/common/Button'
import BookingCard from '../../components/BookingCard'
import BookingSkeleton from '../../components/BookingSkeleton'
import BookingStatus from '../../components/BookingStatus'
import EmptyState from '../../components/EmptyState'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { updateBookingStatus } from '../../services/bookingService'
import { BOOKING_STATUS, COLLECTIONS } from '../../constants'
import { cn } from '../../utils'

const TABS = [
  { key: BOOKING_STATUS.PENDING, label: 'Requests' },
  { key: BOOKING_STATUS.ACCEPTED, label: 'Active' },
  { key: BOOKING_STATUS.COMPLETED, label: 'Completed' },
  { key: BOOKING_STATUS.CANCELLED, label: 'Cancelled' },
  { key: 'all', label: 'All' },
]

const BookingRequests = () => {
  const { profile } = useAuth()
  const uid = profile?.id
  const [tab, setTab] = useState(BOOKING_STATUS.PENDING)
  const [actingOn, setActingOn] = useState(null)

  const { docs: bookings, loading } = useRealtimeCollection({
    collection: COLLECTIONS.BOOKINGS,
    field: 'providerId',
    value: uid,
    orderByField: 'createdAt',
    direction: 'desc',
  })

  const filtered = useMemo(
    () => (tab === 'all' ? bookings : bookings.filter((b) => b.status === tab)),
    [bookings, tab]
  )

  const act = async (booking, status, successMessage) => {
    setActingOn(booking.id)
    try {
      await updateBookingStatus(booking.id, status)
      toast.success(successMessage)
    } catch (error) {
      toast.error(error?.message || 'Failed to update booking.')
    } finally {
      setActingOn(null)
    }
  }

  const renderActions = (booking) => {
    if (booking.status === BOOKING_STATUS.PENDING) {
      return (
        <>
          <Button
            variant="danger"
            size="sm"
            disabled={actingOn === booking.id}
            onClick={() => act(booking, BOOKING_STATUS.REJECTED, 'Booking rejected.')}
          >
            Reject
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={actingOn === booking.id}
            onClick={() => act(booking, BOOKING_STATUS.ACCEPTED, 'Booking accepted.')}
          >
            Accept
          </Button>
        </>
      )
    }
    if (booking.status === BOOKING_STATUS.ACCEPTED) {
      return (
        <Button
          variant="primary"
          size="sm"
          disabled={actingOn === booking.id}
          onClick={() => act(booking, BOOKING_STATUS.COMPLETED, 'Booking marked as complete.')}
        >
          Complete
        </Button>
      )
    }
    return <BookingStatus status={booking.status} />
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Booking requests</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Review new requests and manage your active jobs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button as={Link} to="/provider/bookings/completed" variant="secondary" size="sm">
            Completed bookings
          </Button>
          <Button as={Link} to="/provider/calendar" variant="secondary" size="sm">
            Calendar
          </Button>
        </div>
      </motion.div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
              tab === item.key
                ? 'bg-brand-600 text-white shadow-soft'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <BookingSkeleton count={3} />
      ) : filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((booking, index) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              party="provider"
              index={index}
              to={`/provider/bookings/${booking.id}`}
              actions={renderActions(booking)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Inbox}
          title={tab === BOOKING_STATUS.PENDING ? 'No pending requests' : `No ${tab} bookings`}
          description={
            tab === BOOKING_STATUS.PENDING
              ? 'When a customer books one of your services, it will appear here for review.'
              : 'Bookings in this state will appear here.'
          }
        />
      )}
    </div>
  )
}

export default BookingRequests
