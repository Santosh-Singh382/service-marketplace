// BookingForm — shared customer booking form (date, time, address, contact,
// notes). Service and provider are read-only because they come from the
// listing being booked. Backed by react-hook-form validation.

import { useForm } from 'react-hook-form'
import { Calendar, Clock, MapPin, Phone, Send, StickyNote } from 'lucide-react'
import Card from './common/Card'
import Input from './common/Input'
import Button from './common/Button'
import { TIME_SLOTS } from '../constants'

const fieldClass =
  'input-field w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500'

// Local timezone's today, formatted as yyyy-mm-dd for the min date attribute.
const todayIso = () => {
  const d = new Date()
  const offset = d.getTimezoneOffset()
  const local = new Date(d.getTime() - offset * 60 * 1000)
  return local.toISOString().split('T')[0]
}

const BookingForm = ({ service, defaultValues = {}, loading = false, onSubmit }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues })

  const fieldError = (name) =>
    errors[name] ? <p className="mt-1 text-xs font-medium text-rose-600">{errors[name].message}</p> : null

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      {/* Read-only service summary */}
      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Booking summary</p>
          <span className="text-xl font-bold text-brand-600 dark:text-brand-300">
            {service.price != null ? `$${service.price}` : '—'}
          </span>
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-slate-900 dark:text-white">{service.title}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Provided by <span className="font-semibold text-slate-700 dark:text-slate-200">{service.providerName || 'Service provider'}</span>
          </p>
        </div>
      </Card>

      <Card className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Service date
            </label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                min={todayIso()}
                className={`${fieldClass} pl-10`}
                {...register('bookingDate', {
                  required: 'Please choose a date',
                  validate: (value) => value >= todayIso() || 'Date cannot be in the past',
                })}
              />
            </div>
            {fieldError('bookingDate')}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Preferred time
            </label>
            <div className="relative">
              <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select className={`${fieldClass} pl-10`} {...register('bookingTime', { required: 'Please choose a time' })}>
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
            Contact number
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              className="pl-10"
              type="tel"
              placeholder="e.g. (555) 123-4567"
              error={errors.phone?.message}
              {...register('phone', {
                required: 'Please enter a contact number',
                minLength: { value: 7, message: 'Contact number looks too short' },
              })}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Additional notes{' '}
            <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <div className="relative">
            <StickyNote className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <textarea
              rows={4}
              className={`${fieldClass} pl-10`}
              placeholder="Anything the provider should know — access details, pet info, special requests…"
              {...register('notes')}
            />
          </div>
          {fieldError('notes')}
        </div>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="submit" size="lg" loading={loading} leftIcon={<Send className="h-4 w-4" />}>
          Confirm booking
        </Button>
      </div>
    </form>
  )
}

export default BookingForm
