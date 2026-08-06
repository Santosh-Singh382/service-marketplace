// ServiceDetails — public single-service view. Only active listings should ever
// resolve here (see firestore.rules), but the view also guards against drafts.

import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Briefcase,
  CalendarClock,
  Clock,
  ImageOff,
  MapPin,
  RefreshCw,
  Star,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import SaveButton from '../../components/SaveButton'
import { useServiceById } from '../../hooks/useServiceById'
import { recordServiceView } from '../../services/recommendationService'
import { createConversation } from '../../services/chatService'
import { isActiveServiceStatus } from '../../constants'
import { cn } from '../../utils'
import { toast } from 'react-hot-toast'

const DetailRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 text-sm">
    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
      <Icon className="h-4 w-4" />
    </span>
    <div>
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
      <p className="mt-0.5 font-medium text-slate-800 dark:text-slate-100">{value}</p>
    </div>
  </div>
)

const ServiceDetails = () => {
  const { id } = useParams()
  const { isAuthenticated, role, profile } = useAuth()
  const navigate = useNavigate()
  const { service, loading, error, refetch } = useServiceById(id)
  const [selected, setSelected] = useState(0)

  useEffect(() => {
    if (service?.id) recordServiceView(service.id)
  }, [service?.id])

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
        title="Service not found"
        description="This listing is unavailable right now."
        action={
          <Link to="/services" className="btn-primary">
            Browse services
          </Link>
        }
      />
    )
  }

  const images = service.images ?? []
  const activeImage = images[selected] ?? images[0]

  const handleBook = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/services/${service.id}` } })
      return
    }
    if (role === 'provider') {
      toast.info('Providers can’t book services — switch to a customer account.')
      return
    }
    navigate(`/customer/book/${service.id}`)
  }

  const handleMessage = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/services/${service.id}` } })
      return
    }
    if (role === 'provider' && profile?.id === service.providerId) return
    try {
      const { id: conversationId } = await createConversation({
        customerId: profile?.id,
        providerId: service.providerId,
        serviceId: service.id,
        customerName: profile?.name,
        providerName: service.providerName,
        customerPhoto: profile?.photo,
        providerPhoto: service.providerPhoto ?? '',
        serviceTitle: service.title,
      })
      navigate(role === 'provider' ? '/provider/chat' : '/customer/chat', {
        state: { openConversation: conversationId },
      })
    } catch (error) {
      console.error('Failed to start chat:', error)
      toast.error(error?.message || 'Could not start a chat.')
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <Link
        to="/services"
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <ArrowLeft className="h-4 w-4" /> Back to all services
      </Link>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          {activeImage ? (
            <img src={activeImage} alt={service.title} className="aspect-[4/3] w-full rounded-xl object-cover" />
          ) : (
            <span className="flex aspect-[4/3] w-full items-center justify-center rounded-xl bg-slate-100 text-slate-300 dark:bg-slate-800 dark:text-slate-600">
              <ImageOff className="h-12 w-12" />
            </span>
          )}
          {images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {images.map((image, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelected(index)}
                  className={cn(
                    'h-16 w-16 overflow-hidden rounded-lg border-2 transition',
                    index === selected ? 'border-brand-500' : 'border-transparent opacity-70 hover:opacity-100'
                  )}
                >
                  <img src={image} alt={`${service.title} ${index + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
                {service.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                <Star className="h-3 w-3 fill-current" />
                {service.rating > 0 ? service.rating : 'New'}
              </span>
            </div>

            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{service.title}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Offered by <span className="font-semibold text-slate-700 dark:text-slate-200">{service.providerName}</span>
            </p>

            <p className="text-3xl font-bold text-brand-600 dark:text-brand-300">${service.price}</p>

            <div className="grid gap-3 sm:grid-cols-2">
              <DetailRow icon={Clock} label="Duration" value={service.duration || '—'} />
              <DetailRow icon={MapPin} label="Location" value={service.location || '—'} />
              <DetailRow icon={CalendarClock} label="Availability" value={service.availability || '—'} />
              <DetailRow
                icon={Star}
                label="Reviews"
                value={`${service.reviewCount ?? 0} review${(service.reviewCount ?? 0) === 1 ? '' : 's'}`}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Button fullWidth size="lg" onClick={handleBook}>
                Book this service
              </Button>
              {role !== 'provider' || profile?.id !== service.providerId ? (
                <Button fullWidth size="lg" variant="secondary" onClick={handleMessage}>
                  Message provider
                </Button>
              ) : null}
            </div>
            <SaveButton serviceId={service.id} showLabel fullWidth className="w-full" />
          </Card>
        </div>
      </div>

      <Card>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">About this service</h2>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {service.description || 'No description provided.'}
        </p>
      </Card>
    </div>
  )
}

export default ServiceDetails
