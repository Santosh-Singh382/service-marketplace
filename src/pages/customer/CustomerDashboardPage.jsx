// CustomerDashboardPage — overview for customers backed by real Firestore data.

import { motion } from 'framer-motion'
import {
  Calendar,
  Heart,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  CalendarClock,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import DashboardCard from '../../components/DashboardCard'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import BookingStatus from '../../components/BookingStatus'
import EmptyState from '../../components/EmptyState'
import { useCollectionCounts } from '../../hooks/useCollectionCounts'
import { useDocs } from '../../hooks/useDocs'
import { BOOKING_STATUS, COLLECTIONS } from '../../constants'
import { formatDate } from '../../utils'

const CustomerDashboardPage = () => {
  const { profile } = useAuth()
  const uid = profile?.id

  const { counts, loading } = useCollectionCounts(
    [
      { key: 'bookings', collection: COLLECTIONS.BOOKINGS, field: 'customerId', value: uid },
      {
        key: 'pending',
        collection: COLLECTIONS.BOOKINGS,
        field: 'customerId',
        value: uid,
        statusField: 'status',
        statusValue: BOOKING_STATUS.PENDING,
      },
      {
        key: 'completed',
        collection: COLLECTIONS.BOOKINGS,
        field: 'customerId',
        value: uid,
        statusField: 'status',
        statusValue: BOOKING_STATUS.COMPLETED,
      },
      {
        key: 'cancelled',
        collection: COLLECTIONS.BOOKINGS,
        field: 'customerId',
        value: uid,
        statusField: 'status',
        statusValue: BOOKING_STATUS.CANCELLED,
      },
    ]
  )

  const { docs: upcomingBookings, loading: bookingsLoading } = useDocs({
    collection: COLLECTIONS.BOOKINGS,
    field: 'customerId',
    value: uid,
    orderByField: 'createdAt',
    direction: 'desc',
    limitCount: 5,
  })

  const activeBookings = upcomingBookings.filter(
    (b) => b.status === BOOKING_STATUS.PENDING || b.status === BOOKING_STATUS.ACCEPTED
  )

  const savedServices = profile?.savedServices ?? []

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white shadow-glow sm:p-8"
      >
        <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
          <Sparkles className="h-3.5 w-3.5" /> Customer dashboard
        </p>
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
          Hi {profile?.name?.split(' ')[0] || 'there'}, ready to get things done?
        </h1>
        <p className="mt-2 max-w-lg text-sm text-brand-100">
          Book trusted pros, track your upcoming jobs, and discover services
          tailored to your home.
        </p>
        <Link
          to="/services"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-slate-100"
        >
          Browse services <ArrowRight className="h-4 w-4" />
        </Link>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          icon={Calendar}
          label="Total bookings"
          value={counts.bookings ?? 0}
          loading={loading}
          accent="brand"
          index={0}
        />
        <DashboardCard
          icon={CalendarClock}
          label="Pending bookings"
          value={counts.pending ?? 0}
          loading={loading}
          accent="amber"
          index={1}
        />
        <DashboardCard
          icon={CheckCircle2}
          label="Completed services"
          value={counts.completed ?? 0}
          loading={loading}
          accent="emerald"
          index={2}
        />
        <DashboardCard
          icon={XCircle}
          label="Cancelled bookings"
          value={counts.cancelled ?? 0}
          loading={loading}
          accent="rose"
          index={3}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Upcoming bookings</CardTitle>
              <CardDescription>Your scheduled services.</CardDescription>
            </div>
            <Link
              to="/customer/bookings"
              className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300"
            >
              View all
            </Link>
          </CardHeader>
          {bookingsLoading ? (
            <div className="space-y-3">
              {[0, 1].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : activeBookings.length > 0 ? (
            <ul className="space-y-3">
              {activeBookings.map((b) => (
                <li
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div>
                    <p className="font-semibold">{b.serviceTitle || 'Service booking'}</p>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                      <CalendarClock className="h-3.5 w-3.5" /> {b.bookingDate || formatDate(b.createdAt)} · {b.bookingTime || '—'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <BookingStatus status={b.status} />
                    {b.price != null && (
                      <p className="text-sm font-semibold">${b.price}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={Calendar}
              title="No bookings yet"
              description="When you book a service it will show up here."
              action={
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300"
                >
                  Browse services <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Saved services</CardTitle>
            <CardDescription>Services you've saved for later.</CardDescription>
          </CardHeader>
          {savedServices.length > 0 ? (
            <ul className="space-y-3">
              {savedServices.slice(0, 4).map((id) => (
                <li
                  key={id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold">Service #{id.slice(0, 8)}</p>
                    <p className="text-xs text-slate-500">Saved for later</p>
                  </div>
                  <Link
                    to="/customer/favorites"
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300"
                  >
                    Open <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={Heart}
              title="Nothing saved yet"
              description="Tap the heart on any service to keep it here."
            />
          )}
          <Link
            to="/customer/favorites"
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300"
          >
            View all saved <ArrowRight className="h-4 w-4" />
          </Link>
        </Card>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold">Complete your profile</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            A complete profile helps providers confirm who they're working with.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {[
            { done: !!profile?.photoURL, label: 'Photo' },
            { done: !!profile?.phone, label: 'Phone' },
            { done: !!profile?.address, label: 'Address' },
          ].map((item) => (
            <span
              key={item.label}
              className={
                item.done
                  ? 'inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                  : 'inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400'
              }
            >
              <CheckCircle2 className="h-3 w-3" /> {item.label}
            </span>
          ))}
        </div>
        <Link
          to="/customer/edit-profile"
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300"
        >
          Update profile <ArrowRight className="h-4 w-4" />
        </Link>
      </Card>

      <Card className="text-sm text-slate-500 dark:text-slate-400">
        Member since {formatDate(profile?.createdAt)}.
      </Card>
    </div>
  )
}

export default CustomerDashboardPage
