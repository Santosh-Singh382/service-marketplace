// Calendar — provider's monthly view of their bookings. Each day shows how
// many bookings fall on it (colour-coded by status); clicking a day lists the
// bookings with the usual accept / reject / complete actions. Realtime.

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarDays, ChevronLeft, ChevronRight, Inbox } from 'lucide-react'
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

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const localIso = (d) => {
  const offset = d.getTimezoneOffset()
  const local = new Date(d.getTime() - offset * 60 * 1000)
  return local.toISOString().split('T')[0]
}

// Format a "yyyy-mm-dd" string in the local timezone without the UTC parsing
// shift that `new Date('yyyy-mm-dd')` introduces in negative-offset zones.
const formatIsoDate = (iso) => {
  if (!iso) return '—'
  const [year, month, day] = iso.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

// Small local helper so the legend/summary doesn't need the labels map.
const BOOKING_STATUS_LABEL = (status) =>
  ({
    [BOOKING_STATUS.PENDING]: 'Pending',
    [BOOKING_STATUS.ACCEPTED]: 'Accepted',
    [BOOKING_STATUS.REJECTED]: 'Rejected',
    [BOOKING_STATUS.COMPLETED]: 'Completed',
    [BOOKING_STATUS.CANCELLED]: 'Cancelled',
  })[status] ?? status

const STATUS_DOT = {
  [BOOKING_STATUS.PENDING]: 'bg-amber-400',
  [BOOKING_STATUS.ACCEPTED]: 'bg-sky-400',
  [BOOKING_STATUS.COMPLETED]: 'bg-emerald-400',
  [BOOKING_STATUS.REJECTED]: 'bg-rose-400',
  [BOOKING_STATUS.CANCELLED]: 'bg-slate-300 dark:bg-slate-600',
}

const ProviderCalendar = () => {
  const { profile } = useAuth()
  const uid = profile?.id
  const today = new Date()

  const [view, setView] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [selectedDate, setSelectedDate] = useState(() => localIso(today))
  const [actingOn, setActingOn] = useState(null)

  const { docs: bookings, loading } = useRealtimeCollection({
    collection: COLLECTIONS.BOOKINGS,
    field: 'providerId',
    value: uid,
  })

  const bookingsByDate = useMemo(() => {
    const map = {}
    bookings.forEach((booking) => {
      const key = booking.bookingDate
      if (key) {
        map[key] = map[key] ?? []
        map[key].push(booking)
      }
    })
    return map
  }, [bookings])

  const cells = useMemo(() => {
    const year = view.getFullYear()
    const month = view.getMonth()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const firstDay = new Date(year, month, 1).getDay()

    const result = []
    for (let i = 0; i < firstDay; i += 1) result.push({ blank: true, key: `blank-${i}` })
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = localIso(new Date(year, month, day))
      result.push({ blank: false, key: date, date, day })
    }
    return result
  }, [view])

  const monthLabel = view.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })

  const dayBookings = bookingsByDate[selectedDate] ?? []
  const selectedCount = dayBookings.length
  const selectedLabel = formatIsoDate(selectedDate)

  const changeMonth = (delta) => {
    setView((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1))
  }

  const goToToday = () => {
    setView(new Date(today.getFullYear(), today.getMonth(), 1))
    setSelectedDate(localIso(today))
  }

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

  const summary = useMemo(() => {
    const counts = {}
    bookings.forEach((b) => {
      counts[b.status] = (counts[b.status] ?? 0) + 1
    })
    return counts
  }, [bookings])

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Calendar</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Your bookings at a glance. Tap a day to review or manage requests.
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Month grid */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{monthLabel}</h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  aria-label="Previous month"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goToToday}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map((day) => (
                <div key={day} className="pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {day}
                </div>
              ))}

              {cells.map((cell) => {
                if (cell.blank) return <div key={cell.key} className="aspect-square" />

                const dayBookingsList = bookingsByDate[cell.date] ?? []
                const isToday = cell.date === localIso(today)
                const isSelected = cell.date === selectedDate
                const visibleStatuses = [...new Set(dayBookingsList.map((b) => b.status))].slice(0, 3)

                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => setSelectedDate(cell.date)}
                    className={cn(
                      'flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition',
                      isSelected
                        ? 'bg-brand-600 text-white shadow-soft'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800',
                      isToday && !isSelected && 'font-bold text-brand-600 ring-1 ring-brand-500/60 dark:text-brand-300'
                    )}
                  >
                    <span className="leading-none">{cell.day}</span>
                    {dayBookingsList.length > 0 && (
                      <span className={cn('mt-1 text-[10px] font-bold', isSelected ? 'text-brand-100' : 'text-slate-400')}>
                        {dayBookingsList.length}
                      </span>
                    )}
                    <span className="mt-0.5 flex gap-0.5">
                      {visibleStatuses.map((status) => (
                        <span
                          key={status}
                          className={cn('h-1.5 w-1.5 rounded-full', STATUS_DOT[status] ?? 'bg-slate-300')}
                        />
                      ))}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Status legend */}
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 px-1 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400" /> Pending
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-400" /> Accepted
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-400" /> Rejected
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-600" /> Cancelled
            </span>
          </div>
        </div>

        {/* Selected day summary */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
                <CalendarDays className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Selected day</p>
                <p className="font-bold text-slate-900 dark:text-white">{selectedLabel}</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              {selectedCount === 0
                ? 'No bookings scheduled for this day.'
                : `${selectedCount} booking${selectedCount === 1 ? '' : 's'} scheduled.`}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.entries(summary).map(([status, count]) => (
              <span
                key={status}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                <span className={cn('h-2 w-2 rounded-full', STATUS_DOT[status] ?? 'bg-slate-300')} />
                {BOOKING_STATUS_LABEL(status)} · {count}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bookings for the selected day */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
          Bookings on {selectedLabel}
        </h2>
        {loading ? (
          <BookingSkeleton count={2} />
        ) : dayBookings.length > 0 ? (
          <div className="space-y-3">
            {dayBookings.map((booking, index) => (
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
            title="Nothing scheduled here"
            description="Bookings on this day will show up here with quick actions."
          />
        )}
      </div>
    </div>
  )
}

export default ProviderCalendar
