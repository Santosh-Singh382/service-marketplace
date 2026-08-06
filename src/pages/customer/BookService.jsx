// BookService — customer booking form for a specific service listing.

import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Briefcase, RefreshCw } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import Button from '../../components/common/Button'
import BookingForm from '../../components/BookingForm'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { useServiceById } from '../../hooks/useServiceById'
import { createBooking } from '../../services/bookingService'
import { isActiveServiceStatus } from '../../constants'

const BookService = () => {
  const { serviceId } = useParams()
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { service, loading, error, refetch } = useServiceById(serviceId)
  const [submitting, setSubmitting] = useState(false)

  console.log('[BookService] serviceId:', serviceId, '| status:', service?.status, '| service:', service)

  if (loading) return <LoadingSpinner label="Loading service…" />

  if (error) {
    return (
      <EmptyState
        icon={RefreshCw}
        title="Couldn't load this service"
        description="Something went wrong while fetching this listing. Check your connection and try again."
        action={
          <Button onClick={refetch} leftIcon={<RefreshCw className="h-4 w-4" />}>
            Try again
          </Button>
        }
      />
    )
  }

  if (!service || !isActiveServiceStatus(service.status)) {
    return (
      <EmptyState
        icon={Briefcase}
        title="Service not available"
        description="This listing is no longer accepting bookings."
        action={
          <Link to="/services" className="btn-primary">
            Browse services
          </Link>
        }
      />
    )
  }

  const handleSubmit = async (values) => {
    setSubmitting(true)
    try {
      const { id: bookingId } = await createBooking({
        serviceId: service.id,
        serviceTitle: service.title,
        providerId: service.providerId,
        providerName: service.providerName,
        customerId: profile?.id,
        customerName: profile?.name,
        bookingDate: values.bookingDate,
        bookingTime: values.bookingTime,
        address: values.address,
        phone: values.phone,
        notes: values.notes ?? '',
        price: service.price,
      })
      toast.success('Booking request sent!')
      navigate(`/customer/bookings/${bookingId}`, { replace: true })
    } catch (error) {
      console.error('Failed to create booking:', error)
      toast.error(error?.message || 'Failed to create booking.')
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Link
          to={`/services/${service.id}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" /> Back to service
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">Book this service</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Pick a date and time that works for you — the provider will confirm.
        </p>
      </motion.div>

      <BookingForm
        service={service}
        defaultValues={{ phone: profile?.phone ?? '', address: profile?.address ?? '' }}
        loading={submitting}
        onSubmit={handleSubmit}
      />
    </div>
  )
}

export default BookService
