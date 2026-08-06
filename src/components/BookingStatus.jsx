// BookingStatus — colored status badge for a booking.
// Thin wrapper over the generic StatusBadge so booking statuses stay themed
// consistently across booking cards, details pages and dashboards.

import { BOOKING_STATUS, BOOKING_STATUS_LABELS } from '../constants'
import StatusBadge from './admin/StatusBadge'

const STATUS_TONES = {
  [BOOKING_STATUS.PENDING]: 'amber',
  [BOOKING_STATUS.ACCEPTED]: 'sky',
  [BOOKING_STATUS.REJECTED]: 'rose',
  [BOOKING_STATUS.COMPLETED]: 'emerald',
  [BOOKING_STATUS.CANCELLED]: 'slate',
}

const BookingStatus = ({ status, className = '' }) => {
  return (
    <StatusBadge
      value={status}
      label={BOOKING_STATUS_LABELS[status] ?? status ?? 'Pending'}
      tone={STATUS_TONES[status] ?? 'amber'}
      className={className}
    />
  )
}

export default BookingStatus
