// AdminProviderDetailPage — full admin view of one provider: profile, KPIs,
// business/contact details, recent activity, services and admin actions.

import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  Ban,
  Briefcase,
  CalendarCheck,
  Clock,
  DollarSign,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Unlock,
  UserX,
} from 'lucide-react'
import toast from 'react-hot-toast'
import PageHeader from '../../components/admin/PageHeader'
import ProfileCard from '../../components/admin/ProfileCard'
import InfoCard from '../../components/admin/InfoCard'
import DetailStatsCard from '../../components/admin/DetailStatsCard'
import ActivityCard from '../../components/admin/ActivityCard'
import ActionCard from '../../components/admin/ActionCard'
import StatusBadge from '../../components/admin/StatusBadge'
import ConfirmationModal from '../../components/admin/ConfirmationModal'
import Card from '../../components/common/Card'
import EmptyState from '../../components/EmptyState'
import { useRealtimeDoc } from '../../hooks/useRealtimeDoc'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { deleteUserById, setUserStatus, verifyProvider } from '../../services/userService'
import { deleteFile } from '../../services/uploadService'
import {
  BOOKING_STATUS,
  BOOKING_STATUS_LABELS,
  COLLECTIONS,
  isActiveServiceStatus,
  ROLES,
  SERVICE_STATUS_LABELS,
  USER_STATUS,
  VERIFICATION_LABELS,
  VERIFICATION_STATUS,
} from '../../constants'
import { formatCurrency, formatDate } from '../../utils'

const VERIFICATION_TONES = {
  [VERIFICATION_STATUS.PENDING]: 'amber',
  [VERIFICATION_STATUS.APPROVED]: 'emerald',
  [VERIFICATION_STATUS.REJECTED]: 'rose',
}

const ACCOUNT_TONES = {
  [USER_STATUS.ACTIVE]: 'emerald',
  [USER_STATUS.BLOCKED]: 'rose',
}

const toMillis = (value) => value?.toMillis ? value.toMillis() : new Date(value ?? 0).getTime()

const getReviewText = (r) => r.text ?? r.comment ?? r.review ?? r.message ?? ''

const ProviderDetailSkeleton = () => (
  <div className="space-y-6">
    <Card className="animate-pulse p-6">
      <div className="flex items-center gap-4">
        <div className="h-20 w-20 rounded-full bg-slate-100 dark:bg-slate-800" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-56 max-w-full rounded bg-slate-100 dark:bg-slate-800" />
          <div className="h-4 w-40 rounded bg-slate-100 dark:bg-slate-800" />
        </div>
      </div>
    </Card>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <Card key={i} className="animate-pulse space-y-3 p-5">
          <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800" />
          <div className="h-4 w-24 rounded bg-slate-100 dark:bg-slate-800" />
          <div className="h-7 w-16 rounded bg-slate-100 dark:bg-slate-800" />
        </Card>
      ))}
    </div>
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="animate-pulse space-y-4 p-6 lg:col-span-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3.5 w-3/5 rounded bg-slate-100 dark:bg-slate-800" />
              <div className="h-3 w-2/5 rounded bg-slate-100 dark:bg-slate-800" />
            </div>
          </div>
        ))}
      </Card>
      <div className="space-y-6">
        <Card className="animate-pulse space-y-3 p-6">
          <div className="h-4 w-32 rounded bg-slate-100 dark:bg-slate-800" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-1.5">
              <div className="h-3 w-16 rounded bg-slate-100 dark:bg-slate-800" />
              <div className="h-4 w-28 rounded bg-slate-100 dark:bg-slate-800" />
            </div>
          ))}
        </Card>
      </div>
    </div>
  </div>
)

const AdminProviderDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const { docData: user, loading: userLoading, error: userError } = useRealtimeDoc(COLLECTIONS.USERS, id)
  const { docs: services, loading: servicesLoading } = useRealtimeCollection({
    collection: COLLECTIONS.SERVICES,
    field: 'providerId',
    value: id,
  })
  const { docs: bookings, loading: bookingsLoading } = useRealtimeCollection({
    collection: COLLECTIONS.BOOKINGS,
    field: 'providerId',
    value: id,
  })
  const { docs: allReviews, loading: reviewsLoading } = useRealtimeCollection({
    collection: COLLECTIONS.REVIEWS,
  })

  const reviews = useMemo(() => {
    if (!user) return []
    const names = [user.name, user.businessName].filter(Boolean)
    return allReviews.filter(
      (r) =>
        r.providerId === id ||
        r.providerEmail === user.email ||
        names.some((n) => n && r.providerName === n)
    )
  }, [allReviews, id, user])

  const [actingOn, setActingOn] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const statsLoading = servicesLoading || bookingsLoading || reviewsLoading

  const stats = useMemo(() => {
    const completed = bookings.filter((b) => b.status === BOOKING_STATUS.COMPLETED)
    const earnings = completed.reduce((sum, b) => sum + (Number(b.price) || 0), 0)
    const ratingTotal = reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0)
    return {
      totalServices: services.length,
      activeServices: services.filter((s) => isActiveServiceStatus(s.status)).length,
      totalBookings: bookings.length,
      completed: completed.length,
      earnings,
      avgRating: reviews.length ? ratingTotal / reviews.length : 0,
      reviewCount: reviews.length,
    }
  }, [services, bookings, reviews])

  const recentActivity = useMemo(() => {
    const events = [
      ...bookings.map((b) => ({ kind: 'booking', ...b })),
      ...reviews.map((r) => ({ kind: 'review', ...r })),
      ...services.map((s) => ({ kind: 'service', ...s })),
    ]
    return events.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)).slice(0, 8)
  }, [bookings, reviews, services])

  const displayName = user?.businessName || user?.name || 'Unnamed provider'

  const isPending =
    !user?.verificationStatus || user.verificationStatus === VERIFICATION_STATUS.PENDING
  const isRejected = user?.verificationStatus === VERIFICATION_STATUS.REJECTED
  const isBlocked = user?.status === USER_STATUS.BLOCKED

  const handleVerify = async (status) => {
    setActingOn(`verify:${status}`)
    try {
      await verifyProvider(id, status)
      toast.success(
        status === VERIFICATION_STATUS.APPROVED
          ? `${displayName} approved.`
          : 'Verification rejected.'
      )
    } catch (err) {
      toast.error(err?.message || 'Failed to update verification status.')
    } finally {
      setActingOn('')
    }
  }

  const handleToggleBlock = async () => {
    const next = isBlocked ? USER_STATUS.ACTIVE : USER_STATUS.BLOCKED
    setActingOn('status')
    try {
      await setUserStatus(id, next)
      toast.success(
        next === USER_STATUS.BLOCKED
          ? `${displayName} disabled.`
          : `${displayName} enabled.`
      )
    } catch (err) {
      toast.error(err?.message || 'Failed to update account status.')
    } finally {
      setActingOn('')
    }
  }

  const handleDelete = async () => {
    setDeleteLoading(true)
    try {
      if (user?.photoURL) await deleteFile(user.photoURL).catch(() => {})
      await deleteUserById(id)
      toast.success(`${displayName} deleted.`)
      navigate('/admin/providers')
    } catch (err) {
      toast.error(err?.message || 'Failed to delete provider.')
      setDeleteLoading(false)
    }
  }

  const headerActions = (
    <Link
      to="/admin/providers"
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      <ArrowLeft className="h-3.5 w-3.5" /> Back to providers
    </Link>
  )

  let body
  if (userError) {
    body = (
      <EmptyState
        icon={ShieldAlert}
        title="Couldn't load this provider"
        description={userError.message || 'Something went wrong while fetching this provider.'}
        action={
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            Retry
          </button>
        }
      />
    )
  } else if (!userLoading && !user) {
    body = (
      <EmptyState
        icon={UserX}
        title="Provider not found"
        description="This account may have been deleted or the link is incorrect."
        action={
          <Link
            to="/admin/providers"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            Back to providers
          </Link>
        }
      />
    )
  } else if (!userLoading && user && user.role !== ROLES.PROVIDER) {
    body = (
      <EmptyState
        icon={UserX}
        title="Not a provider account"
        description="This account does not have the service-provider role."
        action={
          <Link
            to="/admin/providers"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            Back to providers
          </Link>
        }
      />
    )
  } else if (userLoading) {
    body = <ProviderDetailSkeleton />
  } else {
    body = (
      <>
        <ProfileCard
          name={displayName}
          email={user.email}
          src={user.photoURL}
          badges={
            <>
              <StatusBadge
                value={user.verificationStatus}
                label={VERIFICATION_LABELS[user.verificationStatus] ?? 'Pending'}
                tone={VERIFICATION_TONES[user.verificationStatus] ?? 'amber'}
              />
              <StatusBadge
                value={user.status}
                label={user.status === USER_STATUS.BLOCKED ? 'Disabled' : 'Active'}
                tone={ACCOUNT_TONES[user.status] ?? 'emerald'}
              />
            </>
          }
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <DetailStatsCard
            icon={Sparkles}
            label="Services"
            value={stats.totalServices}
            hint={`${stats.activeServices} active`}
            accent="brand"
            loading={statsLoading}
            index={0}
          />
          <DetailStatsCard
            icon={CalendarCheck}
            label="Bookings"
            value={stats.totalBookings}
            hint={`${stats.completed} completed`}
            accent="sky"
            loading={statsLoading}
            index={1}
          />
          <DetailStatsCard
            icon={DollarSign}
            label="Earnings"
            value={formatCurrency(stats.earnings)}
            hint="from completed"
            accent="emerald"
            loading={statsLoading}
            index={2}
          />
          <DetailStatsCard
            icon={Star}
            label="Avg rating"
            value={stats.reviewCount ? `${stats.avgRating.toFixed(1)} / 5` : '—'}
            hint={`${stats.reviewCount} review${stats.reviewCount === 1 ? '' : 's'}`}
            accent="amber"
            loading={statsLoading}
            index={3}
          />
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <ActivityCard
              title="Recent activity"
              icon={<Clock className="h-4 w-4" />}
              loading={statsLoading}
              emptyTitle="No activity yet"
              emptyDescription="Bookings, reviews and service changes will appear here."
              items={recentActivity.map((item) => {
                if (item.kind === 'booking') {
                  return {
                    icon: <CalendarCheck className="h-4 w-4" />,
                    title: `${item.customerName || 'A customer'} booked "${item.serviceTitle || 'a service'}"`,
                    subtitle: BOOKING_STATUS_LABELS[item.status] ?? item.status,
                    time: formatDate(item.createdAt),
                    to: '/admin/bookings',
                  }
                }
                if (item.kind === 'review') {
                  return {
                    icon: <Star className="h-4 w-4 text-amber-500" />,
                    title: `${item.customerName || 'A customer'} left a ${Number(item.rating) || 0}-star review`,
                    subtitle: getReviewText(item),
                    time: formatDate(item.createdAt),
                  }
                }
                return {
                  icon: <Sparkles className="h-4 w-4" />,
                  title: `Service ${SERVICE_STATUS_LABELS[item.status] ?? item.status}: ${item.title || 'Untitled'}`,
                  subtitle: item.category || '—',
                  time: formatDate(item.createdAt),
                  to: '/admin/services',
                }
              })}
            />

            <ActivityCard
              title="Recent services"
              icon={<Briefcase className="h-4 w-4" />}
              loading={servicesLoading}
              emptyTitle="No services yet"
              emptyDescription="This provider hasn't published any services."
              items={services.slice(0, 5).map((s) => ({
                icon: <Sparkles className="h-4 w-4" />,
                title: s.title || 'Untitled service',
                subtitle: `${formatCurrency(s.price)} · ${s.category || '—'}`,
                time: formatDate(s.createdAt),
                to: '/admin/services',
              }))}
              footer={
                <Link
                  to="/admin/services"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
                >
                  View all services
                </Link>
              }
            />
          </div>

          <div className="space-y-6">
            <InfoCard
              title="Contact details"
              icon={<Mail className="h-4 w-4" />}
              loading={false}
              items={[
                { label: 'Email', value: user.email, full: true },
                { label: 'Phone', value: user.phone },
                { label: 'City', value: user.city },
                { label: 'Address', value: user.address, full: true },
                { label: 'Joined', value: formatDate(user.createdAt) },
                { label: 'Last updated', value: formatDate(user.updatedAt) },
              ]}
            />

            <InfoCard
              title="Business details"
              icon={<Briefcase className="h-4 w-4" />}
              items={[
                { label: 'Business name', value: user.businessName, full: true },
                { label: 'Category', value: user.category },
                { label: 'Experience', value: user.experience },
                {
                  label: 'Skills',
                  value:
                    Array.isArray(user.skills) && user.skills.length
                      ? user.skills.join(', ')
                      : '',
                  full: true,
                },
                {
                  label: 'Service area',
                  value:
                    Array.isArray(user.serviceArea) && user.serviceArea.length
                      ? user.serviceArea.join(', ')
                      : '',
                  full: true,
                },
              ]}
            />

            <ActionCard
              title="Admin actions"
              icon={<ShieldCheck className="h-4 w-4" />}
              description="Manage this provider's verification and account access."
              actions={[
                ...(isPending || isRejected
                  ? [
                      {
                        label: 'Approve',
                        icon: BadgeCheck,
                        tone: 'emerald',
                        onClick: () => handleVerify(VERIFICATION_STATUS.APPROVED),
                        loading: actingOn === `verify:${VERIFICATION_STATUS.APPROVED}`,
                      },
                    ]
                  : []),
                ...(isPending
                  ? [
                      {
                        label: 'Reject',
                        icon: ShieldAlert,
                        tone: 'rose',
                        onClick: () => handleVerify(VERIFICATION_STATUS.REJECTED),
                        loading: actingOn === `verify:${VERIFICATION_STATUS.REJECTED}`,
                      },
                    ]
                  : []),
                {
                  label: isBlocked ? 'Enable' : 'Disable',
                  icon: isBlocked ? Unlock : Ban,
                  tone: isBlocked ? 'emerald' : 'amber',
                  onClick: handleToggleBlock,
                  loading: actingOn === 'status',
                },
                {
                  label: 'Delete',
                  icon: Trash2,
                  tone: 'rose',
                  onClick: () => setConfirmDelete(true),
                },
              ]}
            />
          </div>
        </div>
      </>
    )
  }

  return (
    <div className="space-y-6 overflow-x-hidden">
      <PageHeader
        eyebrow="Admin · Providers"
        title={userLoading || !user ? 'Provider details' : displayName}
        subtitle={user ? `Provider profile · ${user.id}` : 'Viewing provider details'}
        actions={headerActions}
      />

      {body}

      <ConfirmationModal
        open={confirmDelete}
        title="Delete this provider?"
        description={
          <>
            This permanently removes the Firestore profile for{' '}
            <span className="font-semibold text-slate-900 dark:text-white">{displayName}</span>
            . Services, bookings and reviews linked to this account will remain. This action
            cannot be undone.
          </>
        }
        confirmLabel="Delete provider"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}

export default AdminProviderDetailPage
