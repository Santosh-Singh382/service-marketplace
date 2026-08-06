// ServiceDetails — owner view of a single listing with edit/delete actions.

import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Briefcase,
  CalendarClock,
  CircleDollarSign,
  Clock,
  ImageOff,
  MapPin,
  Pencil,
  Trash2,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useServiceById } from '../../hooks/useServiceById'
import { deleteService } from '../../services/serviceService'
import { SERVICE_STATUS, SERVICE_STATUS_LABELS } from '../../constants'
import { formatDate } from '../../utils'
import { cn } from '../../utils'
import { toast } from 'react-hot-toast'

const STATUS_STYLES = {
  [SERVICE_STATUS.ACTIVE]: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  [SERVICE_STATUS.DRAFT]: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  [SERVICE_STATUS.ARCHIVED]: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
}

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
  const { user } = useAuth()
  const navigate = useNavigate()
  const { service, loading } = useServiceById(id)
  const [selected, setSelected] = useState(0)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  if (loading) return <LoadingSpinner label="Loading service…" />

  if (!service) {
    return (
      <EmptyState
        icon={Briefcase}
        title="Service not found"
        description="It may have been deleted."
        action={
          <Link to="/provider/services" className="btn-primary">
            Back to my services
          </Link>
        }
      />
    )
  }

  if (service.providerId !== user?.uid) {
    navigate('/provider/services', { replace: true })
    return null
  }

  const images = service.images ?? []
  const activeImage = images[selected] ?? images[0]

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await deleteService(id)
      toast.success('Service deleted.')
      navigate('/provider/services')
    } catch (error) {
      toast.error(error?.message || 'Failed to delete service.')
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/provider/services"
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" /> Back to my services
        </Link>
        <div className="flex items-center gap-2">
          <Button as={Link} to={`/provider/services/edit/${service.id}`} variant="secondary" leftIcon={<Pencil className="h-4 w-4" />}>
            Edit
          </Button>
          <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />} onClick={() => setConfirmOpen(true)}>
            Delete
          </Button>
        </div>
      </div>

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
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">{service.title}</h1>
              <span
                className={cn(
                  'rounded-full px-2.5 py-1 text-[11px] font-semibold',
                  STATUS_STYLES[service.status] ?? STATUS_STYLES[SERVICE_STATUS.DRAFT]
                )}
              >
                {SERVICE_STATUS_LABELS[service.status]}
              </span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{service.category}</p>
            <p className="text-2xl font-bold text-brand-600 dark:text-brand-300">${service.price}</p>

            <div className="grid gap-3 sm:grid-cols-2">
              <DetailRow icon={Clock} label="Duration" value={service.duration || '—'} />
              <DetailRow icon={MapPin} label="Location" value={service.location || '—'} />
              <DetailRow icon={CalendarClock} label="Availability" value={service.availability || '—'} />
              <DetailRow icon={CircleDollarSign} label="Updated" value={formatDate(service.updatedAt)} />
            </div>
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">About this service</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {service.description || 'No description provided.'}
            </p>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this service?"
        description={`"${service.title}" and its images will be permanently removed.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}

export default ServiceDetails
