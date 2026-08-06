// ServiceForm — shared create/edit form for service listings. Validation,
// error messages and image management live here so Add/Edit stay thin.

import { useForm } from 'react-hook-form'
import { Save } from 'lucide-react'
import Card from './common/Card'
import Input from './common/Input'
import Button from './common/Button'
import MultiImageUpload from './MultiImageUpload'
import { SERVICE_CATEGORIES } from '../constants'

const fieldClass =
  'input-field w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500'

const ServiceForm = ({
  defaultValues,
  multiImageRef,
  existingImages = [],
  onSubmit,
  submitLabel = 'Save service',
  loading = false,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues })

  const fieldError = (name) =>
    errors[name] ? <p className="mt-1 text-xs font-medium text-rose-600">{errors[name].message}</p> : null

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <Card className="space-y-5">
        <MultiImageUpload
          ref={multiImageRef}
          existing={existingImages}
          disabled={loading}
          label="Service images"
        />

        <Input
          label="Service title"
          placeholder="e.g. Deep home cleaning"
          error={errors.title?.message}
          {...register('title', {
            required: 'Title is required',
            minLength: { value: 5, message: 'Title must be at least 5 characters' },
          })}
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Category
          </label>
          <select className={fieldClass} {...register('category', { required: 'Choose a category' })}>
            <option value="">Select a category…</option>
            {SERVICE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {fieldError('category')}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Description
          </label>
          <textarea
            rows={5}
            className={fieldClass}
            placeholder="Describe the service, what's included and any details customers should know…"
            {...register('description', {
              required: 'Description is required',
              minLength: { value: 20, message: 'Description must be at least 20 characters' },
            })}
          />
          {fieldError('description')}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Price ($)"
            type="number"
            step="0.01"
            min="0"
            placeholder="89"
            error={errors.price?.message}
            {...register('price', {
              required: 'Price is required',
              validate: (value) => Number(value) > 0 || 'Price must be greater than 0',
            })}
          />
          <Input
            label="Duration"
            placeholder="e.g. 2 hours"
            error={errors.duration?.message}
            {...register('duration', {
              required: 'Duration is required',
              minLength: { value: 2, message: 'Duration is too short' },
            })}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Location"
            placeholder="e.g. San Francisco, CA"
            error={errors.location?.message}
            {...register('location', {
              required: 'Location is required',
              minLength: { value: 2, message: 'Location is too short' },
            })}
          />
          <Input
            label="Availability"
            placeholder="e.g. Weekdays 9am–5pm"
            error={errors.availability?.message}
            {...register('availability', {
              required: 'Availability is required',
              minLength: { value: 2, message: 'Availability is too short' },
            })}
          />
        </div>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" loading={loading} leftIcon={<Save className="h-4 w-4" />}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}

export default ServiceForm
