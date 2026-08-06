// BookingDetails (customer) — single booking view with timeline, full details
// and a cancel action. The document is watched in real time so provider
// responses show up instantly.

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
  CreditCard,
  Receipt,
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import Button from '../../components/common/Button'
import BookingStatus from '../../components/BookingStatus'
import EmergencyBadge from '../../components/EmergencyBadge'
import QRCodeCard from '../../components/QRCodeCard'
import BookingTimeline from '../../components/BookingTimeline'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import ConfirmDialog from '../../components/ConfirmDialog'
import RescheduleDialog from '../../components/RescheduleDialog'
import StatusBadge from '../../components/admin/StatusBadge'
import { useRealtimeDoc } from '../../hooks/useRealtimeDoc'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { cancelBooking, rescheduleBooking } from '../../services/bookingService'
import { downloadBookingSummaryPdf } from '../../services/invoiceService'
import {
  BOOKING_STATUS,
  COLLECTIONS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS,
  PAYMENT_STATUS_LABELS,
} from '../../constants'
import { formatCurrency } from '../../utils'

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

const CustomerBookingDetails = () => {
  const { id } = useParams()
  const { t } = useTranslation()
  const { docData: booking, loading } = useRealtimeDoc(COLLECTIONS.BOOKINGS, id)
  const [cancelling, setCancelling] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [rescheduleOpen, setRescheduleOpen] = useState(false)

  const { docs: bookingPayments, loading: paymentLoading } = useRealtimeCollection(
    booking?.id ? { collection: COLLECTIONS.PAYMENTS, field: 'bookingId', value: booking.id } : null
  )
  const payment = bookingPayments?.[0] ?? null

  if (loading) return <LoadingSpinner label="Loading booking…" />

  if (!booking) {
    return (
      <EmptyState
        icon={CalendarX}
        title="Booking not found"
        description="This booking may have been removed."
        action={
          <Link to="/customer/bookings" className="btn-primary">
            Back to my bookings
          </Link>
        }
      />
    )
  }

  const canCancel =
    booking.status === BOOKING_STATUS.PENDING || booking.status === BOOKING_STATUS.ACCEPTED

  const handleCancel = async () => {
    setCancelling(true)
    try {
      await cancelBooking(booking.id)
      toast.success('Booking cancelled.')
      setConfirmOpen(false)
    } catch (error) {
      toast.error(error?.message || 'Failed to cancel booking.')
    } finally {
      setCancelling(false)
    }
  }

  const handleReschedule = async (values) => {
    await rescheduleBooking(booking.id, values)
    toast.success('Booking rescheduled — the provider will confirm the new slot.')
    setRescheduleOpen(false)
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Link
          to="/customer/bookings"
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" /> Back to my bookings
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
                <CardDescription>Your scheduled service information.</CardDescription>
              </div>
            </CardHeader>
            <div className="grid gap-4 sm:grid-cols-2">
              <DetailRow icon={Calendar} label="Service date" value={booking.bookingDate} />
              <DetailRow icon={Clock} label="Time" value={booking.bookingTime} />
              <DetailRow icon={UserRound} label="Provider" value={booking.providerName} />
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
            <Button
              variant="secondary"
              fullWidth
              className="mt-6"
              leftIcon={<Receipt className="h-4 w-4" />}
              onClick={() => downloadBookingSummaryPdf({ booking, customerName: booking.customerName, providerName: booking.providerName })}
            >
              {t('booking.summaryDownload')}
            </Button>
            {canCancel && (
              <>
                <Button
                  variant="secondary"
                  fullWidth
                  className="mt-6"
                  onClick={() => setRescheduleOpen(true)}
                >
                  Reschedule
                </Button>
                <Button
                  variant="danger"
                  fullWidth
                  className="mt-3"
                  onClick={() => setConfirmOpen(true)}
                >
                  Cancel booking
                </Button>
              </>
            )}
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Payment</CardTitle>
                <CardDescription>Settlement status for this booking.</CardDescription>
              </div>
            </CardHeader>
            {paymentLoading ? (
              <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            ) : payment ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    value={payment.paymentStatus}
                    label={PAYMENT_STATUS_LABELS[payment.paymentStatus]}
                    tone={payment.paymentStatus === PAYMENT_STATUS.PAID ? 'emerald' : payment.paymentStatus === PAYMENT_STATUS.PENDING ? 'amber' : 'rose'}
                  />
                  {payment.invoiceNumber && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      <Receipt className="h-3 w-3" /> {payment.invoiceNumber}
                    </span>
                  )}
                </div>
                <div className="mt-3 space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Method</span>
                    <span className="font-semibold">
                      {PAYMENT_METHOD_LABELS[payment.paymentMethod] ?? payment.paymentMethod}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Amount</span>
                    <span className="font-bold text-brand-600 dark:text-brand-300">
                      {formatCurrency(payment.finalAmount ?? payment.amount)}
                    </span>
                  </div>
                </div>
                <Button as={Link} to={`/customer/payments/${payment.id}`} variant="secondary" fullWidth className="mt-4">
                  View payment
                </Button>
              </>
            ) : booking.status !== BOOKING_STATUS.CANCELLED ? (
              <>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  No payment yet for this booking.
                </p>
                <Button as={Link} to={`/customer/pay/${booking.id}`} fullWidth className="mt-4" leftIcon={<CreditCard className="h-4 w-4" />}>
                  Pay now
                </Button>
              </>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                This booking was cancelled, so no payment is due.
              </p>
            )}
          </Card>

          <QRCodeCard booking={booking} title="Show this to your provider" />
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Cancel this booking?"
        description={`"${booking.serviceTitle ?? 'This booking'}" will be cancelled and the provider notified.`}
        confirmLabel="Cancel booking"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setConfirmOpen(false)}
      />

      <RescheduleDialog
        open={rescheduleOpen}
        booking={booking}
        onClose={() => setRescheduleOpen(false)}
        onReschedule={handleReschedule}
      />
    </div>
  )
}

export default CustomerBookingDetails
