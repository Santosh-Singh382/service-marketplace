// EditService — edit an existing listing. Existing images are preserved; any
// newly added images are uploaded after the save and appended to the array.

import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import ServiceForm from '../../components/ServiceForm'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { useServiceById } from '../../hooks/useServiceById'
import { updateService } from '../../services/serviceService'
import { Briefcase } from 'lucide-react'
import { toast } from 'react-hot-toast'

const EditService = () => {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const multiImageRef = useRef(null)
  const [submitting, setSubmitting] = useState(false)

  const { service, loading, error } = useServiceById(id)

  if (loading) return <LoadingSpinner label="Loading service…" />

  if (error || !service) {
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

  const handleSubmit = async (data) => {
    setSubmitting(true)
    try {
      const currentImages = multiImageRef.current?.getUrls() ?? []
      await updateService(id, {
        title: data.title,
        category: data.category,
        description: data.description,
        price: Number(data.price),
        duration: data.duration,
        location: data.location,
        availability: data.availability,
        images: currentImages,
      })

      const uploaded = (await multiImageRef.current?.upload({ serviceId: id })) ?? []
      if (uploaded.length > 0) {
        await updateService(id, { images: [...currentImages, ...uploaded] })
      }

      toast.success('Service updated successfully!')
      navigate('/provider/services')
    } catch (error) {
      toast.error(error?.message || 'Failed to update service.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to={`/provider/services/${id}`}
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <ArrowLeft className="h-4 w-4" /> Back to service
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Edit service</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Update the details — changes are published right away.
        </p>
      </div>

      <ServiceForm
        key={service.id}
        defaultValues={{
          title: service.title,
          category: service.category,
          description: service.description,
          price: service.price,
          duration: service.duration,
          location: service.location,
          availability: service.availability,
        }}
        multiImageRef={multiImageRef}
        existingImages={service.images ?? []}
        onSubmit={handleSubmit}
        loading={submitting}
        submitLabel="Save changes"
      />
    </div>
  )
}

export default EditService
