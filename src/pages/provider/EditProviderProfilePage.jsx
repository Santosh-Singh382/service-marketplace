// EditProviderProfilePage — edit a provider's business details, portfolio,
// certificates, bank details, skills and photo. The form only mounts after the
// profile loads so initial values are never stale.

import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { ArrowLeft, Award, Images, Landmark, MapPin, Save, ShieldAlert } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { updateUserProfile } from '../../services/userService'
import {
  DEFAULT_SERVICE_RADIUS,
  PROVIDER_CATEGORIES,
  SERVICE_RADIUS_OPTIONS,
  STORAGE_FOLDERS,
  VERIFICATION_STATUS,
} from '../../constants'
import LocationPicker from '../../components/maps/LocationPicker'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import ImageUpload from '../../components/ImageUpload'
import MultiImageField from '../../components/MultiImageField'
import LoadingSpinner from '../../components/LoadingSpinner'
import { formatList, parseList } from '../../utils'

const fieldClass =
  'input-field w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500'

const ProviderProfileForm = ({ user, profile }) => {
  const { refreshProfile } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      businessName: profile.businessName ?? '',
      category: profile.category ?? '',
      skills: formatList(profile.skills),
      experience: profile.experience ?? '',
      description: profile.description ?? '',
      serviceArea: formatList(profile.serviceArea),
      availability: profile.availability ?? '',
      serviceRadius: profile.serviceRadius ?? DEFAULT_SERVICE_RADIUS,
      location: profile.location ?? null,
      bankName: profile.bankName ?? '',
      accountHolder: profile.accountHolder ?? '',
      accountNumber: profile.accountNumber ?? '',
      routingNumber: profile.routingNumber ?? '',
    },
  })

  const onSubmit = async ({
    businessName,
    category,
    skills,
    experience,
    description,
    serviceArea,
    availability,
    serviceRadius,
    location,
    bankName,
    accountHolder,
    accountNumber,
    routingNumber,
  }) => {
    try {
      await updateUserProfile(user.uid, {
        businessName,
        category,
        skills: parseList(skills),
        experience,
        description,
        serviceArea: parseList(serviceArea),
        availability,
        serviceRadius: Number(serviceRadius),
        location,
        bankName,
        accountHolder,
        accountNumber,
        routingNumber,
        portfolio: watch('portfolio') ?? profile.portfolio ?? [],
        certificates: watch('certificates') ?? profile.certificates ?? [],
        photoURL: watch('photoURL') ?? profile.photoURL,
      })
      await refreshProfile()
      toast.success('Business profile updated successfully.')
      navigate('/provider/profile', { replace: true })
    } catch (error) {
      toast.error(error?.message || 'Failed to update profile. Please try again.')
    }
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.4 }}
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
      noValidate
    >
      {profile.verificationStatus !== VERIFICATION_STATUS.APPROVED && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Your business is pending verification. Complete your profile to speed
            up the review.
          </p>
        </div>
      )}

      <Card className="space-y-5">
        <ImageUpload
          label="Business image"
          value={profile.photoURL}
          uid={user.uid}
          folder={STORAGE_FOLDERS.BUSINESS_IMAGES}
          onChange={(url) => setValue('photoURL', url)}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Business name"
            placeholder="Maria's Cleaning Co."
            error={errors.businessName?.message}
            {...register('businessName', {
              required: 'Business name is required',
              minLength: { value: 2, message: 'Name is too short' },
            })}
          />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Category
            </label>
            <select
              className={fieldClass}
              {...register('category', { required: 'Choose a category' })}
            >
              <option value="">Select a category…</option>
              {PROVIDER_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.category.message}</p>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Experience"
            placeholder="e.g. 5 years"
            error={errors.experience?.message}
            {...register('experience', {
              required: 'Experience is required',
              minLength: { value: 2, message: 'Too short' },
            })}
          />
          <Input
            label="Availability"
            placeholder="e.g. Mon–Fri, 9am–5pm"
            error={errors.availability?.message}
            {...register('availability', {
              required: 'Availability is required',
              minLength: { value: 2, message: 'Too short' },
            })}
          />
        </div>

        <Input
          label="Skills"
          placeholder="Cleaning, Ironing, Organization"
          helper="Comma-separated list"
          error={errors.skills?.message}
          {...register('skills', { required: 'At least one skill is required' })}
        />

        <Input
          label="Service area"
          placeholder="San Francisco, Oakland, Berkeley"
          helper="Comma-separated cities or zip codes"
          error={errors.serviceArea?.message}
          {...register('serviceArea', { required: 'At least one area is required' })}
        />

        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mb-3 flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 text-brand-600 dark:text-brand-300" />
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                Service location & radius
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pin your base location and choose how far you'll travel. Customers
                in the marketplace can filter by this radius.
              </p>
            </div>
          </div>
          <LocationPicker
            label="Set your service location"
            value={watch('location')}
            onChange={(loc) => setValue('location', loc, { shouldValidate: true })}
          />
          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Travel radius
            </label>
            <select className={fieldClass} {...register('serviceRadius')}>
              {SERVICE_RADIUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Only bookable if your location is pinned.
            </p>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Description
          </label>
          <textarea
            rows={4}
            className={fieldClass}
            placeholder="Tell customers about your business, approach and what makes you great…"
            {...register('description', {
              required: 'Description is required',
              minLength: { value: 20, message: 'Write at least 20 characters' },
            })}
          />
          {errors.description && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.description.message}</p>
          )}
        </div>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Images className="h-5 w-5 text-brand-600 dark:text-brand-300" />
            <div>
              <CardTitle>Portfolio</CardTitle>
              <CardDescription>
                Showcase your best work. Photos upload instantly and appear on your
                business profile.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <MultiImageField
          uid={user.uid}
          folder={STORAGE_FOLDERS.PORTFOLIO_IMAGES}
          label=""
          existing={profile.portfolio ?? []}
          maxImages={6}
          onChange={(urls) => setValue('portfolio', urls)}
        />
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-brand-600 dark:text-brand-300" />
            <div>
              <CardTitle>Certificates</CardTitle>
              <CardDescription>
                Upload certificates or qualifications as images to build trust.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <MultiImageField
          uid={user.uid}
          folder={STORAGE_FOLDERS.CERTIFICATES}
          label=""
          existing={profile.certificates ?? []}
          maxImages={4}
          onChange={(urls) => setValue('certificates', urls)}
        />
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Landmark className="h-5 w-5 text-brand-600 dark:text-brand-300" />
            <div>
              <CardTitle>Bank details</CardTitle>
              <CardDescription>
                Where your payouts are sent. Only visible to you and admins.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Account holder"
            placeholder="Maria Santos"
            {...register('accountHolder', {
              required: 'Account holder is required',
              minLength: { value: 2, message: 'Too short' },
            })}
          />
          <Input
            label="Bank name"
            placeholder="e.g. Chase Bank"
            {...register('bankName', {
              required: 'Bank name is required',
              minLength: { value: 2, message: 'Too short' },
            })}
          />
          <Input
            label="Account number"
            type="password"
            autoComplete="off"
            placeholder="••••••••"
            helper="Stored securely and masked on your public profile."
            {...register('accountNumber', {
              required: 'Account number is required',
              pattern: {
                value: /^\d{6,20}$/,
                message: 'Enter a valid account number',
              },
            })}
          />
          <Input
            label="Routing number"
            type="password"
            autoComplete="off"
            placeholder="••••••••"
            {...register('routingNumber', {
              required: 'Routing number is required',
              pattern: {
                value: /^\d{9}$/,
                message: 'Routing numbers have 9 digits',
              },
            })}
          />
        </div>
      </Card>

      <div className="flex justify-end">
        <Button
          type="submit"
          loading={isSubmitting}
          leftIcon={<Save className="h-4 w-4" />}
        >
          Save changes
        </Button>
      </div>
    </motion.form>
  )
}

const EditProviderProfilePage = () => {
  const { user, profile } = useAuth()

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
            Service provider
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Edit business profile</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Show customers what your business does best.
          </p>
        </div>
        <Button variant="ghost" as={Link} to="/provider/profile" leftIcon={<ArrowLeft className="h-4 w-4" />}>
          Back to profile
        </Button>
      </motion.div>

      {!profile || !user ? (
        <LoadingSpinner label="Loading profile…" />
      ) : (
        <ProviderProfileForm user={user} profile={profile} />
      )}
    </div>
  )
}

export default EditProviderProfilePage
