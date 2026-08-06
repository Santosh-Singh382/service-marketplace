// MyBookings — customer's booking history with status filters and cancel action.
// Uses a realtime listener so status updates from providers appear instantly.

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import Button from '../../components/common/Button'
import BookingCard from '../../components/BookingCard'
import BookingSkeleton from '../../components/BookingSkeleton'
import EmptyState from '../../components/EmptyState'
import ConfirmDialog from '../../components/ConfirmDialog'
import RescheduleDialog from '../../components/RescheduleDialog'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { cancelBooking, rescheduleBooking } from '../../services/bookingService'
import { BOOKING_STATUS, COLLECTIONS } from '../../constants'
import { cn } from '../../utils'

const TABS = [
  { key: 'all', label: 'All' },
  { key: BOOKING_STATUS.PENDING, label: 'Pending' },
  { key: BOOKING_STATUS.ACCEPTED, label: 'Accepted' },
  { key: BOOKING_STATUS.COMPLETED, label: 'Completed' },
  { key: BOOKING_STATUS.CANCELLED, label: 'Cancelled' },
]

const MyBookings = () => {
  const { profile } = useAuth()
  const uid = profile?.id
  const [tab, setTab] = useState('all')
  const [toCancel, setToCancel] = useState(null)
  const [toReschedule, setToReschedule] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const { docs: bookings, loading } = useRealtimeCollection({
    collection: COLLECTIONS.BOOKINGS,
    field: 'customerId',
    value: uid,
    orderByField: 'createdAt',
    direction: 'desc',
  })

  const filtered = useMemo(
    () => (tab === 'all' ? bookings : bookings.filter((b) => b.status === tab)),
    [bookings, tab]
  )

  const handleCancel = async () => {
    if (!toCancel) return
    setCancelling(true)
    try {
      await cancelBooking(toCancel.id)
      toast.success('Booking cancelled.')
      setToCancel(null)
    } catch (error) {
      toast.error(error?.message || 'Failed to cancel booking.')
    } finally {
      setCancelling(false)
    }
  }

  const handleReschedule = async (values) => {
    if (!toReschedule) return
    await rescheduleBooking(toReschedule.id, values)
    toast.success('Booking rescheduled — the provider will confirm the new slot.')
    setToReschedule(null)
  }

  const canCancel = (booking) =>
    booking.status === BOOKING_STATUS.PENDING || booking.status === BOOKING_STATUS.ACCEPTED

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My bookings</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track your requests and see provider updates in real time.
          </p>
        </div>
        <Button as={Link} to="/services" leftIcon={<Plus className="h-4 w-4" />}>
          Book a service
        </Button>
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
              party="customer"
              index={index}
              to={`/customer/bookings/${booking.id}`}
              actions={
                canCancel(booking) && (
                  <>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setToReschedule(booking)}
                    >
                      Reschedule
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setToCancel(booking)}
                      className="!bg-transparent !text-rose-600 shadow-none hover:!bg-rose-50 dark:hover:!bg-rose-900/20"
                    >
                      Cancel
                    </Button>
                  </>
                )
              }
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Calendar}
          title={tab === 'all' ? 'No bookings yet' : `No ${tab} bookings`}
          description="When you book a service it will appear here."
          action={
            <Button as={Link} to="/services" leftIcon={<Plus className="h-4 w-4" />}>
              Browse services
            </Button>
          }
        />
      )}

      <ConfirmDialog
        open={!!toCancel}
        title="Cancel this booking?"
        description={`"${toCancel?.serviceTitle ?? 'This booking'}" will be cancelled and the provider notified.`}
        confirmLabel="Cancel booking"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setToCancel(null)}
      />

      <RescheduleDialog
        open={!!toReschedule}
        booking={toReschedule}
        onClose={() => setToReschedule(null)}
        onReschedule={handleReschedule}
      />
    </div>
  )
}

export default MyBookings
