// BookingCard — shared booking summary used in customer and provider lists.
// `party` switches which side of the booking is highlighted (the other party),
// `actions` renders the context-specific buttons (cancel/accept/reject/complete).

import { motion } from 'framer-motion'
import { ArrowRight, Calendar, Clock, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import BookingStatus from './BookingStatus'
import EmergencyBadge from './EmergencyBadge'

const Detail = ({ icon: Icon, children }) => (
  <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
    <Icon className="h-3.5 w-3.5 shrink-0" />
    <span className="truncate">{children}</span>
  </span>
)

const BookingCard = ({ booking, party = 'customer', to, actions, index = 0 }) => {
  const otherParty = party === 'provider' ? booking.customerName : booking.providerName

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-semibold text-slate-900 dark:text-white">
            {booking.serviceTitle || 'Service booking'}
          </h3>
          {booking.isEmergency && <EmergencyBadge />}
          <BookingStatus status={booking.status} />
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {party === 'provider' ? 'Customer' : 'Provider'}:{' '}
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {otherParty || '—'}
          </span>
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          <Detail icon={Calendar}>{booking.bookingDate || 'Date TBD'}</Detail>
          <Detail icon={Clock}>{booking.bookingTime || 'Time TBD'}</Detail>
          {booking.address && <Detail icon={MapPin}>{booking.address}</Detail>}
        </div>
        {booking.price != null && (
          <p className="text-sm font-bold text-brand-600 dark:text-brand-300">
            ${booking.price}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {to && (
          <Link
            to={to}
            className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-brand-600 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-900/20"
          >
            View details <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
        {actions}
      </div>
    </motion.div>
  )
}

export default BookingCard
