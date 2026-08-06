// EditProfilePage — edit a customer's name, phone, address, city and photo.
// The form only mounts after the profile loads so initial values are current.

import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { ArrowLeft, Save, UserRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { updateUserProfile } from '../../services/userService'
import { STORAGE_FOLDERS } from '../../constants'
import Card from '../../components/common/Card'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import ImageUpload from '../../components/ImageUpload'
import LoadingSpinner from '../../components/LoadingSpinner'

const CustomerProfileForm = ({ user, profile }) => {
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
      name: profile.name ?? '',
      phone: profile.phone ?? '',
      address: profile.address ?? '',
      city: profile.city ?? '',
    },
  })

  const onSubmit = async ({ name, phone, address, city }) => {
    try {
      await updateUserProfile(user.uid, {
        name,
        phone,
        address,
        city,
        photoURL: watch('photoURL') ?? profile.photoURL,
      })
      await refreshProfile()
      toast.success('Profile updated successfully.')
      navigate('/customer/profile', { replace: true })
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
      <Card className="space-y-5">
        <ImageUpload
          label="Profile photo"
          value={profile.photoURL}
          uid={user.uid}
          folder={STORAGE_FOLDERS.PROFILE_IMAGES}
          onChange={(url) => setValue('photoURL', url)}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Full name"
            placeholder="Jane Doe"
            leftIcon={<UserRound className="h-4 w-4" />}
            error={errors.name?.message}
            {...register('name', {
              required: 'Name is required',
              minLength: { value: 2, message: 'Name is too short' },
            })}
          />
          <Input
            label="Phone number"
            type="tel"
            placeholder="+1 (555) 123-4567"
            error={errors.phone?.message}
            {...register('phone', {
              pattern: {
                value: /^[+\d][\d\s().-]{6,}$/,
                message: 'Enter a valid phone number',
              },
            })}
          />
        </div>

        <Input
          label="Address"
          placeholder="123 Market St, Apt 4"
          error={errors.address?.message}
          {...register('address')}
        />

        <Input
          label="City"
          placeholder="San Francisco"
          error={errors.city?.message}
          {...register('city')}
        />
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

const EditProfilePage = () => {
  const { user, profile } = useAuth()

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">
            Customer
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Edit profile</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Keep your contact details up to date.
          </p>
        </div>
        <Button variant="ghost" as={Link} to="/customer/profile" leftIcon={<ArrowLeft className="h-4 w-4" />}>
          Back to profile
        </Button>
      </motion.div>

      {!profile || !user ? (
        <LoadingSpinner label="Loading profile…" />
      ) : (
        <CustomerProfileForm user={user} profile={profile} />
      )}
    </div>
  )
}

export default EditProfilePage
