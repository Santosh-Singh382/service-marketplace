// ProviderProfilePage — read-only view of the provider's business profile.

import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Award, Briefcase, Images, Landmark, ShieldAlert } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import ProfileCard from '../../components/ProfileCard'
import Button from '../../components/common/Button'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { VERIFICATION_LABELS, VERIFICATION_STATUS } from '../../constants'
import { cn, formatDate } from '../../utils'

const Chip = ({ children }) => (
  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
    {children}
  </span>
)

// Show only the last 4 digits of an account number.
const maskAccount = (value = '') => {
  const digits = value.replace(/\D/g, '')
  if (digits.length === 0) return '—'
  const last4 = digits.slice(-4)
  return `•••• •••• ${last4}`
}

const ProviderProfilePage = () => {
  const { profile, role } = useAuth()

  if (!profile) return <LoadingSpinner label="Loading profile…" />

  const skills = Array.isArray(profile.skills) ? profile.skills : []
  const serviceArea = Array.isArray(profile.serviceArea) ? profile.serviceArea : []

  const details = [
    { label: 'Business name', value: profile.businessName || '—' },
    { label: 'Category', value: profile.category || '—' },
    { label: 'Experience', value: profile.experience || '—' },
    { label: 'Availability', value: profile.availability || '—' },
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
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
            Service provider
          </p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">Business profile</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            How customers see your business on ServiceHub.
          </p>
        </div>
        <Button
          as={Link}
          to="/provider/edit-profile"
          variant="secondary"
          leftIcon={<Briefcase className="h-4 w-4" />}
        >
          Edit business details
        </Button>
      </motion.div>

      {profile.verificationStatus === VERIFICATION_STATUS.PENDING && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Your business is pending verification. The team reviews profiles
            within 1–2 business days — adding your portfolio and certificates
            helps you get approved faster.
          </p>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
      >
        <ProfileCard
          profile={profile}
          roleLabel={role || 'Provider'}
          bannerClassName="from-emerald-600 to-emerald-800"
          verificationLabel={VERIFICATION_LABELS[profile.verificationStatus] ?? '—'}
          details={details}
        />
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Description</CardTitle>
              <CardDescription>What you offer and how you work.</CardDescription>
            </div>
          </CardHeader>
          {profile.description ? (
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {profile.description}
            </p>
          ) : (
            <EmptyState
              icon={Briefcase}
              title="No description yet"
              description="Add a short description to attract more customers."
              action={
                <Link
                  to="/provider/edit-profile"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:underline dark:text-emerald-300"
                >
                  Add description <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
          )}
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Skills & service area</CardTitle>
              <CardDescription>Tagged capabilities and where you operate.</CardDescription>
            </div>
          </CardHeader>
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">Skills</p>
              <div className="flex flex-wrap gap-2">
                {skills.length > 0 ? (
                  skills.map((skill) => <Chip key={skill}>{skill}</Chip>)
                ) : (
                  <p className="text-sm text-slate-400 dark:text-slate-500">No skills added yet.</p>
                )}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">Service area</p>
              <div className="flex flex-wrap gap-2">
                {serviceArea.length > 0 ? (
                  serviceArea.map((area) => <Chip key={area}>{area}</Chip>)
                ) : (
                  <p className="text-sm text-slate-400 dark:text-slate-500">No service area set.</p>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Images className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
              <div>
                <CardTitle>Portfolio</CardTitle>
                <CardDescription>Examples of your recent work.</CardDescription>
              </div>
            </div>
          </CardHeader>
          {(profile.portfolio?.length ?? 0) > 0 ? (
            <div className="grid grid-cols-3 gap-2">
              {profile.portfolio.map((url) => (
                <a key={url} href={url} target="_blank" rel="noreferrer">
                  <img
                    src={url}
                    alt="Portfolio work"
                    loading="lazy"
                    className="aspect-square w-full rounded-xl object-cover transition hover:opacity-80"
                  />
                </a>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Images}
              title="No portfolio yet"
              description="Showcase your best work to win more bookings."
            />
          )}
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
              <div>
                <CardTitle>Certificates</CardTitle>
                <CardDescription>Qualifications and certifications.</CardDescription>
              </div>
            </div>
          </CardHeader>
          {(profile.certificates?.length ?? 0) > 0 ? (
            <div className="grid grid-cols-3 gap-2">
              {profile.certificates.map((url) => (
                <a key={url} href={url} target="_blank" rel="noreferrer">
                  <img
                    src={url}
                    alt="Certificate"
                    loading="lazy"
                    className="aspect-square w-full rounded-xl object-cover transition hover:opacity-80"
                  />
                </a>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Award}
              title="No certificates yet"
              description="Upload qualifications to build customer trust."
            />
          )}
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Landmark className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
            <div>
              <CardTitle>Bank details</CardTitle>
              <CardDescription>Payout account — details are masked.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Account holder', value: profile.accountHolder || '—' },
            { label: 'Bank name', value: profile.bankName || '—' },
            { label: 'Account number', value: maskAccount(profile.accountNumber) },
            { label: 'Routing number', value: profile.routingNumber ? '••••••' : '—' },
          ].map((item) => (
            <div key={item.label} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/40">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{item.value}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className={cn('flex items-center justify-between gap-3 text-sm')}>
        <div>
          <p className="font-semibold">Verification status</p>
          <p className="text-slate-500 dark:text-slate-400">
            Providers are reviewed by the ServiceHub team.
          </p>
        </div>
        <span
          className={cn(
            'rounded-full px-3 py-1 text-xs font-semibold',
            profile.verificationStatus === 'approved' || profile.verificationStatus === 'verified'
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
              : profile.verificationStatus === 'rejected'
              ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
              : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
          )}
        >
          {VERIFICATION_LABELS[profile.verificationStatus] ?? 'Pending'}
        </span>
      </Card>
    </div>
  )
}

export default ProviderProfilePage
