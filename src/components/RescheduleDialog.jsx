// RescheduleDialog — modal form for moving a booking to a new date/time.
// Reuses the booking fields (date, time, address, notes) and lets the caller
// handle the actual update so it can show its own success/error toasts.

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { Calendar, CalendarClock, Clock, MapPin, StickyNote, X } from 'lucide-react'
import Button from './common/Button'
import Input from './common/Input'
import { TIME_SLOTS } from '../constants'

const fieldClass =
  'input-field w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500'

const todayIso = () => {
  const d = new Date()
  const offset = d.getTimezoneOffset()
  const local = new Date(d.getTime() - offset * 60 * 1000)
  return local.toISOString().split('T')[0]
}

const RescheduleDialog = ({ open = false, booking = null, onClose, onReschedule }) => {
  const [submitting, setSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm()

  // Reset the form every time the dialog opens so a booking always shows its
  // own current values (fixes stale fields when reopening or switching bookings).
  useEffect(() => {
    if (open && booking) {
      reset({
        bookingDate: booking.bookingDate ?? '',
        bookingTime: booking.bookingTime ?? '',
        address: booking.address ?? '',
        notes: booking.notes ?? '',
      })
    }
  }, [open, booking, reset])

  if (!open || !booking) return null

  const fieldError = (name) =>
    errors[name] ? <p className="mt-1 text-xs font-medium text-rose-600">{errors[name].message}</p> : null

  const handleConfirm = async (values) => {
    setSubmitting(true)
    try {
      await onReschedule({
        bookingDate: values.bookingDate,
        bookingTime: values.bookingTime,
        address: values.address,
        notes: values.notes ?? '',
      })
      reset()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
          <CalendarClock className="h-6 w-6" />
        </span>

        <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">Reschedule booking</h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {booking.serviceTitle || 'This booking'} is currently set for {booking.bookingDate} at{' '}
          {booking.bookingTime || 'TBD'}.
        </p>

        <form onSubmit={handleSubmit(handleConfirm)} noValidate className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                New date
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="date"
                  min={todayIso()}
                  defaultValue={booking.bookingDate}
                  className={`${fieldClass} pl-10`}
                  {...register('bookingDate', {
                    required: 'Please choose a new date',
                    validate: (value) => value >= todayIso() || 'Date cannot be in the past',
                  })}
                />
              </div>
              {fieldError('bookingDate')}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                New time
              </label>
              <div className="relative">
                <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  defaultValue={booking.bookingTime}
                  className={`${fieldClass} pl-10`}
                  {...register('bookingTime', { required: 'Please choose a new time' })}
                >
                  <option value="">Select a time…</option>
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
              {fieldError('bookingTime')}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Service address
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                className="pl-10"
                defaultValue={booking.address}
                placeholder="Street, city, zip"
                error={errors.address?.message}
                {...register('address', {
                  required: 'Please enter the service address',
                  minLength: { value: 5, message: 'Address looks too short' },
                })}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Additional notes <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <div className="relative">
              <StickyNote className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <textarea
                rows={3}
                defaultValue={booking.notes}
                className={`${fieldClass} pl-10`}
                placeholder="Anything the provider should know…"
                {...register('notes')}
              />
            </div>
            {fieldError('notes')}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting} leftIcon={<CalendarClock className="h-4 w-4" />}>
              Confirm reschedule
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default RescheduleDialog
