// BookingDetails (provider) — single booking view with the customer's
// information and provider actions (accept / reject / complete). Realtime.

import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Phone,
  StickyNote,
  UserRound,
  CalendarX,
  Check,
  X,
  PackageCheck,
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import Button from '../../components/common/Button'
import BookingStatus from '../../components/BookingStatus'
import EmergencyBadge from '../../components/EmergencyBadge'
import QRCodeCard from '../../components/QRCodeCard'
import BookingTimeline from '../../components/BookingTimeline'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { useRealtimeDoc } from '../../hooks/useRealtimeDoc'
import { updateBookingStatus } from '../../services/bookingService'
import { BOOKING_STATUS, COLLECTIONS } from '../../constants'

const DetailRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 text-sm">
    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
      <Icon className="h-4 w-4" />
    </span>
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-0.5 break-words font-medium text-slate-800 dark:text-slate-100">{value || '—'}</p>
    </div>
  </div>
)

const ProviderBookingDetails = () => {
  const { id } = useParams()
  const { docData: booking, loading } = useRealtimeDoc(COLLECTIONS.BOOKINGS, id)
  const [actingOn, setActingOn] = useState(false)

  if (loading) return <LoadingSpinner label="Loading booking…" />

  if (!booking) {
    return (
      <EmptyState
        icon={CalendarX}
        title="Booking not found"
        description="This booking may have been removed."
        action={
          <Link to="/provider/bookings" className="btn-primary">
            Back to booking requests
          </Link>
        }
      />
    )
  }

  const act = async (status, successMessage) => {
    setActingOn(true)
    try {
      await updateBookingStatus(booking.id, status)
      toast.success(successMessage)
    } catch (error) {
      toast.error(error?.message || 'Failed to update booking.')
    } finally {
      setActingOn(false)
    }
  }

  const actions =
    booking.status === BOOKING_STATUS.PENDING ? (
      <div className="flex flex-col gap-3">
        <Button
          variant="primary"
          fullWidth
          leftIcon={<Check className="h-4 w-4" />}
          loading={actingOn}
          onClick={() => act(BOOKING_STATUS.ACCEPTED, 'Booking accepted.')}
        >
          Accept booking
        </Button>
        <Button
          variant="danger"
          fullWidth
          leftIcon={<X className="h-4 w-4" />}
          disabled={actingOn}
          onClick={() => act(BOOKING_STATUS.REJECTED, 'Booking rejected.')}
        >
          Reject booking
        </Button>
      </div>
    ) : booking.status === BOOKING_STATUS.ACCEPTED ? (
      <Button
        variant="primary"
        fullWidth
        leftIcon={<PackageCheck className="h-4 w-4" />}
        loading={actingOn}
        onClick={() => act(BOOKING_STATUS.COMPLETED, 'Booking marked as complete.')}
      >
        Mark as completed
      </Button>
    ) : null

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Link
          to="/provider/bookings"
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" /> Back to booking requests
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {booking.serviceTitle || 'Booking details'}
          </h1>
          {booking.isEmergency && <EmergencyBadge />}
          <BookingStatus status={booking.status} />
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Progress</CardTitle>
                <CardDescription>Where this booking stands.</CardDescription>
              </div>
            </CardHeader>
            <BookingTimeline booking={booking} />
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Booking details</CardTitle>
                <CardDescription>Customer and service information.</CardDescription>
              </div>
            </CardHeader>
            <div className="grid gap-4 sm:grid-cols-2">
              <DetailRow icon={UserRound} label="Customer" value={booking.customerName} />
              <DetailRow icon={Calendar} label="Service date" value={booking.bookingDate} />
              <DetailRow icon={Clock} label="Time" value={booking.bookingTime} />
              <DetailRow icon={MapPin} label="Address" value={booking.address} />
              <DetailRow icon={Phone} label="Contact number" value={booking.phone} />
              <DetailRow icon={StickyNote} label="Notes" value={booking.notes} />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Service</span>
                <span className="font-semibold">{booking.serviceTitle || '—'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Price</span>
                <span className="font-bold text-brand-600 dark:text-brand-300">
                  {booking.price != null ? `$${booking.price}` : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Status</span>
                <BookingStatus status={booking.status} />
              </div>
            </div>
            {actions && <div className="mt-6">{actions}</div>}
          </Card>

          <QRCodeCard
            booking={booking}
            title="Scan to verify this booking"
          />
        </div>
      </div>
    </div>
  )
}

export default ProviderBookingDetails
