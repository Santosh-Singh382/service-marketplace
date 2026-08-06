// AdminCustomerDetailPage — full admin view of one customer: profile, KPIs,
// contact details, recent activity, saved services and admin actions.

import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Ban,
  Briefcase,
  CalendarCheck,
  Clock,
  DollarSign,
  Heart,
  Mail,
  MessageSquare,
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
import { deleteUserById, setUserStatus } from '../../services/userService'
import { getServiceById } from '../../services/serviceService'
import { deleteFile } from '../../services/uploadService'
import {
  BOOKING_STATUS,
  BOOKING_STATUS_LABELS,
  COLLECTIONS,
  ROLES,
  USER_STATUS,
} from '../../constants'
import { formatCurrency, formatDate } from '../../utils'

const ACCOUNT_TONES = {
  [USER_STATUS.ACTIVE]: 'emerald',
  [USER_STATUS.BLOCKED]: 'rose',
}

const toMillis = (value) => value?.toMillis ? value.toMillis() : new Date(value ?? 0).getTime()

const getReviewText = (r) => r.text ?? r.comment ?? r.review ?? r.message ?? ''

const CustomerDetailSkeleton = () => (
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
)

const AdminCustomerDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const { docData: user, loading: userLoading, error: userError } = useRealtimeDoc(COLLECTIONS.USERS, id)
  const { docs: bookings, loading: bookingsLoading } = useRealtimeCollection({
    collection: COLLECTIONS.BOOKINGS,
    field: 'customerId',
    value: id,
  })
  const { docs: allReviews, loading: reviewsLoading } = useRealtimeCollection({
    collection: COLLECTIONS.REVIEWS,
  })

  const reviews = useMemo(() => {
    if (!user) return []
    const names = [user.name].filter(Boolean)
    return allReviews.filter(
      (r) =>
        r.customerId === id ||
        r.customerEmail === user.email ||
        names.some((n) => n && r.customerName === n)
    )
  }, [allReviews, id, user])

  const [actingOn, setActingOn] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const savedIds = useMemo(
    () => (Array.isArray(user?.savedServices) ? user.savedServices : []),
    [user?.savedServices]
  )
  const savedKey = savedIds.join(',')
  const [savedServices, setSavedServices] = useState([])
  const [savedLoading, setSavedLoading] = useState(false)

  useEffect(() => {
    let mounted = true
    if (!savedIds.length) {
      setSavedServices([])
      setSavedLoading(false)
      return
    }
    setSavedLoading(true)
    Promise.all(savedIds.slice(0, 5).map((sid) => getServiceById(sid).catch(() => null)))
      .then((docs) => {
        if (mounted) setSavedServices(docs.filter(Boolean))
      })
      .finally(() => {
        if (mounted) setSavedLoading(false)
      })
    return () => {
      mounted = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedKey])

  const statsLoading = bookingsLoading || reviewsLoading

  const stats = useMemo(() => {
    const completed = bookings.filter((b) => b.status === BOOKING_STATUS.COMPLETED)
    const spent = completed.reduce((sum, b) => sum + (Number(b.price) || 0), 0)
    const ratingTotal = reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0)
    return {
      totalBookings: bookings.length,
      completed: completed.length,
      spent,
      reviewCount: reviews.length,
      avgRating: reviews.length ? ratingTotal / reviews.length : 0,
      savedCount: savedIds.length,
    }
  }, [bookings, reviews, savedIds])

  const recentActivity = useMemo(() => {
    const events = [
      ...bookings.map((b) => ({ kind: 'booking', ...b })),
      ...reviews.map((r) => ({ kind: 'review', ...r })),
    ]
    return events.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)).slice(0, 8)
  }, [bookings, reviews])

  const displayName = user?.name || 'Unnamed customer'
  const isBlocked = user?.status === USER_STATUS.BLOCKED
  const isProvider = user?.role === ROLES.PROVIDER

  const handleToggleBlock = async () => {
    const next = isBlocked ? USER_STATUS.ACTIVE : USER_STATUS.BLOCKED
    setActingOn('status')
    try {
      await setUserStatus(id, next)
      toast.success(
        next === USER_STATUS.BLOCKED ? `${displayName} disabled.` : `${displayName} enabled.`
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
      navigate('/admin/users')
    } catch (err) {
      toast.error(err?.message || 'Failed to delete customer.')
      setDeleteLoading(false)
    }
  }

  const headerActions = (
    <Link
      to="/admin/users"
      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      <ArrowLeft className="h-3.5 w-3.5" /> Back to users
    </Link>
  )

  let body
  if (userError) {
    body = (
      <EmptyState
        icon={ShieldAlert}
        title="Couldn't load this customer"
        description={userError.message || 'Something went wrong while fetching this customer.'}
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
        title="Customer not found"
        description="This account may have been deleted or the link is incorrect."
        action={
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-700"
          >
            Back to users
          </Link>
        }
      />
    )
  } else if (userLoading) {
    body = <CustomerDetailSkeleton />
  } else {
    body = (
      <>
        {isProvider && (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-800 dark:border-sky-900/40 dark:bg-sky-900/20 dark:text-sky-200">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>
              This account is a service provider.{' '}
              <Link
                to={`/admin/providers/${user.id}`}
                className="font-semibold underline hover:opacity-80"
              >
                View provider details
              </Link>
            </span>
          </div>
        )}

        <ProfileCard
          name={displayName}
          email={user.email}
          src={user.photoURL}
          badges={
            <StatusBadge
              value={user.status}
              label={user.status === USER_STATUS.BLOCKED ? 'Disabled' : 'Active'}
              tone={ACCOUNT_TONES[user.status] ?? 'emerald'}
            />
          }
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <DetailStatsCard
            icon={CalendarCheck}
            label="Bookings"
            value={stats.totalBookings}
            hint={`${stats.completed} completed`}
            accent="brand"
            loading={statsLoading}
            index={0}
          />
          <DetailStatsCard
            icon={DollarSign}
            label="Total spent"
            value={formatCurrency(stats.spent)}
            hint="on completed"
            accent="emerald"
            loading={statsLoading}
            index={1}
          />
          <DetailStatsCard
            icon={MessageSquare}
            label="Reviews written"
            value={stats.reviewCount}
            hint={stats.reviewCount ? `avg ${stats.avgRating.toFixed(1)}★` : undefined}
            accent="amber"
            loading={statsLoading}
            index={2}
          />
          <DetailStatsCard
            icon={Heart}
            label="Saved services"
            value={stats.savedCount}
            hint="in favorites"
            accent="rose"
            loading={userLoading}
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
              emptyDescription="Bookings and reviews will appear here."
              items={recentActivity.map((item) => {
                if (item.kind === 'booking') {
                  return {
                    icon: <CalendarCheck className="h-4 w-4" />,
                    title: `Booked "${item.serviceTitle || 'a service'}"`,
                    subtitle: `${item.providerName || 'A provider'} · ${
                      BOOKING_STATUS_LABELS[item.status] ?? item.status
                    }`,
                    time: formatDate(item.createdAt),
                    to: '/admin/bookings',
                  }
                }
                return {
                  icon: <Star className="h-4 w-4 text-amber-500" />,
                  title: `Reviewed "${item.serviceTitle || 'a service'}" (${Number(item.rating) || 0}★)`,
                  subtitle: getReviewText(item),
                  time: formatDate(item.createdAt),
                }
              })}
            />

            <ActivityCard
              title="Recent bookings"
              icon={<Briefcase className="h-4 w-4" />}
              loading={bookingsLoading}
              emptyTitle="No bookings yet"
              emptyDescription="This customer hasn't placed any bookings."
              items={bookings.slice(0, 5).map((b) => ({
                icon: <CalendarCheck className="h-4 w-4" />,
                title: b.serviceTitle || 'Untitled booking',
                subtitle: `${b.providerName || '—'} · ${BOOKING_STATUS_LABELS[b.status] ?? b.status}`,
                time: formatDate(b.createdAt),
                to: '/admin/bookings',
              }))}
              footer={
                <Link
                  to="/admin/bookings"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
                >
                  View all bookings
                </Link>
              }
            />

            <ActivityCard
              title="Saved services"
              icon={<Heart className="h-4 w-4" />}
              loading={savedLoading}
              emptyTitle="Nothing saved"
              emptyDescription="This customer hasn't saved any services yet."
              items={savedServices.map((s) => ({
                icon: <Sparkles className="h-4 w-4" />,
                title: s.title || 'Untitled service',
                subtitle: `${formatCurrency(s.price)} · ${s.category || '—'}`,
                time: formatDate(s.createdAt),
                to: '/admin/services',
              }))}
            />
          </div>

          <div className="space-y-6">
            <InfoCard
              title="Contact details"
              icon={<Mail className="h-4 w-4" />}
              items={[
                { label: 'Email', value: user.email, full: true },
                { label: 'Phone', value: user.phone },
                { label: 'City', value: user.city },
                { label: 'Address', value: user.address, full: true },
                { label: 'Joined', value: formatDate(user.createdAt) },
                { label: 'Last updated', value: formatDate(user.updatedAt) },
              ]}
            />

            <ActionCard
              title="Admin actions"
              icon={<ShieldCheck className="h-4 w-4" />}
              description="Manage this customer's account access."
              actions={[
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
        eyebrow="Admin · Customers"
        title={userLoading || !user ? 'Customer details' : displayName}
        subtitle={user ? `Customer profile · ${user.id}` : 'Viewing customer details'}
        actions={headerActions}
      />

      {body}

      <ConfirmationModal
        open={confirmDelete}
        title="Delete this customer?"
        description={
          <>
            This permanently removes the Firestore profile for{' '}
            <span className="font-semibold text-slate-900 dark:text-white">{displayName}</span>
            . Bookings and reviews linked to this account will remain. This action cannot be
            undone.
          </>
        }
        confirmLabel="Delete customer"
        loading={deleteLoading}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}

export default AdminCustomerDetailPage
