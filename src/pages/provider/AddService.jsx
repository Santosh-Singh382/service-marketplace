// AddService — publish a new listing. Images are uploaded only after the
// service document exists (Storage path needs serviceId).

import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ShieldAlert } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import ServiceForm from '../../components/ServiceForm'
import { createService, updateService } from '../../services/serviceService'
import { SERVICE_STATUS, VERIFICATION_STATUS } from '../../constants'
import { toast } from 'react-hot-toast'

const AddService = () => {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const multiImageRef = useRef(null)
  const [submitting, setSubmitting] = useState(false)

  const isApproved = profile?.verificationStatus === VERIFICATION_STATUS.APPROVED

  const handleSubmit = async (data) => {
    if (!user?.uid) return
    setSubmitting(true)
    try {
      const { id } = await createService({
        providerId: user.uid,
        providerName: profile?.businessName || profile?.name || 'Service Provider',
        title: data.title,
        category: data.category,
        description: data.description,
        price: Number(data.price),
        duration: data.duration,
        location: data.location,
        availability: data.availability,
        status: SERVICE_STATUS.ACTIVE,
      })

      const uploaded = (await multiImageRef.current?.upload({ serviceId: id })) ?? []
      if (uploaded.length > 0) {
        await updateService(id, { images: uploaded })
      }

      toast.success('Service published successfully!')
      navigate('/provider/services')
    } catch (error) {
      toast.error(error?.message || 'Failed to create service.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to="/provider/services"
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <ArrowLeft className="h-4 w-4" /> Back to my services
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Add a service</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Fill in the details below — you can publish it immediately.
        </p>
      </div>

      {!isApproved && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Only approved providers can publish services. Wait for your business
            profile to be approved by the admin team, then return here.
          </p>
        </div>
      )}

      {isApproved ? (
        <ServiceForm
          defaultValues={{
            title: '',
            category: '',
            description: '',
            price: '',
            duration: '',
            location: '',
            availability: '',
          }}
          multiImageRef={multiImageRef}
          onSubmit={handleSubmit}
          loading={submitting}
          submitLabel="Publish service"
        />
      ) : (
        <Link
          to="/provider/profile"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-700"
        >
          Check my business profile
        </Link>
      )}
    </div>
  )
}

export default AddService
