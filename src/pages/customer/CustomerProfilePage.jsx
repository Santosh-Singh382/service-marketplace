// CustomerProfilePage — read-only view of the signed-in customer's profile.

import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, UserRound } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import ProfileCard from '../../components/ProfileCard'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import LoadingSpinner from '../../components/LoadingSpinner'
import { formatDate } from '../../utils'

const CustomerProfilePage = () => {
  const { profile, role } = useAuth()

  if (!profile) return <LoadingSpinner label="Loading profile…" />

  const details = [
    { label: 'Email', value: profile.email || '—' },
    { label: 'Phone', value: profile.phone || '—' },
    { label: 'Address', value: profile.address || '—' },
    { label: 'City', value: profile.city || '—' },
    { label: 'Member since', value: formatDate(profile.createdAt) },
    { label: 'Last updated', value: formatDate(profile.updatedAt) },
  ]

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">
            Customer
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">My profile</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Your personal details and contact information.
          </p>
        </div>
        <Button as={Link} to="/customer/edit-profile" leftIcon={<ArrowRight className="h-4 w-4 rotate-180" />}>
          Edit profile
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <ProfileCard
          profile={profile}
          roleLabel={role || 'Customer'}
          details={details}
        />
      </motion.div>

      <Card className="text-sm text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-2">
          <UserRound className="h-4 w-4" />
          Need to change your password? Use the login page's “forgot password” link.
        </span>
      </Card>
    </div>
  )
}

export default CustomerProfilePage
