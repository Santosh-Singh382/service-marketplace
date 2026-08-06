// BookingTimeline — vertical status timeline for booking details pages.
// Shows the lifecycle visually: requested -> accepted -> completed, with
// terminal steps for rejected / cancelled bookings.

import { Check, X, CalendarCheck, PackageCheck, Ban } from 'lucide-react'
import { BOOKING_STATUS } from '../constants'
import { cn, formatDate } from '../utils'

const Step = ({ icon: Icon, title, subtitle, state, color, last = false }) => {
  const done = state === 'done'
  const current = state === 'current'

  return (
    <div className="relative flex gap-3">
      {!last && (
        <span
          className={cn(
            'absolute left-[15px] top-9 h-full w-0.5',
            done ? 'bg-emerald-400' : 'bg-slate-200 dark:bg-slate-700'
          )}
        />
      )}
      <span
        className={cn(
          'relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
          done && 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300',
          current && color,
          !done && !current && 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className={cn('pb-6', !last && '')}>
        <p className={cn('text-sm font-semibold', done || current ? 'text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500')}>
          {title}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
      </div>
    </div>
  )
}

const currentColor = 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300'

const BookingTimeline = ({ booking }) => {
  const status = booking.status
  const createdLabel = `Requested ${formatDate(booking.createdAt)}`

  if (status === BOOKING_STATUS.REJECTED) {
    return (
      <div>
        <Step icon={Check} title="Request sent" subtitle={createdLabel} state="done" />
        <Step
          icon={X}
          title="Booking not accepted"
          subtitle="The provider was unable to take this booking."
          state="current"
          color="bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300"
          last
        />
      </div>
    )
  }

  if (status === BOOKING_STATUS.CANCELLED) {
    return (
      <div>
        <Step icon={Check} title="Request sent" subtitle={createdLabel} state="done" />
        <Step
          icon={Ban}
          title="Booking cancelled"
          subtitle="Cancelled before the service took place."
          state="current"
          color="bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
          last
        />
      </div>
    )
  }

  return (
    <div>
      <Step icon={Check} title="Request sent" subtitle={createdLabel} state="done" />
      <Step
        icon={CalendarCheck}
        title="Booking accepted"
        subtitle={status === BOOKING_STATUS.ACCEPTED || status === BOOKING_STATUS.COMPLETED ? 'The provider confirmed this booking.' : 'Waiting for the provider to respond.'}
        state={status === BOOKING_STATUS.ACCEPTED || status === BOOKING_STATUS.COMPLETED ? 'done' : status === BOOKING_STATUS.PENDING ? 'current' : 'todo'}
        color={currentColor}
      />
      <Step
        icon={PackageCheck}
        title="Service completed"
        subtitle={status === BOOKING_STATUS.COMPLETED ? `Completed ${formatDate(booking.updatedAt)}` : 'Completed after the service is delivered.'}
        state={status === BOOKING_STATUS.COMPLETED ? 'done' : 'todo'}
        color={currentColor}
        last
      />
    </div>
  )
}

export default BookingTimeline
