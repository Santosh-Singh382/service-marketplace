// ProviderDashboardPage — overview for service providers backed by real data.

import { motion } from 'framer-motion'
import {
  Briefcase,
  CircleDollarSign,
  Calendar,
  Plus,
  ArrowRight,
  CheckCircle2,
  MessageSquareQuote,
  Clock3,
  PackageCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import DashboardCard from '../../components/DashboardCard'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import Button from '../../components/common/Button'
import BookingStatus from '../../components/BookingStatus'
import EmptyState from '../../components/EmptyState'
import { useCollectionCounts } from '../../hooks/useCollectionCounts'
import { useDocs } from '../../hooks/useDocs'
import { BOOKING_STATUS, COLLECTIONS } from '../../constants'
import { formatDate } from '../../utils'

const ProviderDashboardPage = () => {
  const { profile } = useAuth()
  const uid = profile?.id

  const { counts, loading } = useCollectionCounts([
    {
      key: 'pending',
      collection: COLLECTIONS.BOOKINGS,
      field: 'providerId',
      value: uid,
      statusField: 'status',
      statusValue: BOOKING_STATUS.PENDING,
    },
    {
      key: 'accepted',
      collection: COLLECTIONS.BOOKINGS,
      field: 'providerId',
      value: uid,
      statusField: 'status',
      statusValue: BOOKING_STATUS.ACCEPTED,
    },
    {
      key: 'completed',
      collection: COLLECTIONS.BOOKINGS,
      field: 'providerId',
      value: uid,
      statusField: 'status',
      statusValue: BOOKING_STATUS.COMPLETED,
    },
    {
      key: 'earnings',
      type: 'sum',
      collection: COLLECTIONS.BOOKINGS,
      field: 'providerId',
      value: uid,
      statusField: 'status',
      statusValue: BOOKING_STATUS.COMPLETED,
      sumField: 'price',
    },
  ])

  const { docs: recentOrders, loading: ordersLoading } = useDocs({
    collection: COLLECTIONS.BOOKINGS,
    field: 'providerId',
    value: uid,
    orderByField: 'createdAt',
    direction: 'desc',
    limitCount: 5,
  })

  const { docs: myServices, loading: servicesLoading } = useDocs({
    collection: COLLECTIONS.SERVICES,
    field: 'providerId',
    value: uid,
    orderByField: 'createdAt',
    direction: 'desc',
    limitCount: 3,
  })

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-3xl bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 text-white shadow-glow sm:p-8"
      >
        <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
          Provider dashboard
        </p>
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">
          Welcome, {profile?.name?.split(' ')[0] || 'pro'} — let’s grow your business.
        </h1>
        <p className="mt-2 max-w-lg text-sm text-emerald-100">
          Track bookings, manage your service listings, and keep your business
          profile up to date.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            as={Link}
            to="/provider/services/add"
            leftIcon={<Plus className="h-4 w-4" />}
            className="!bg-white !text-emerald-700 hover:!bg-slate-100"
          >
            Add a service
          </Button>
          <Button
            variant="secondary"
            as={Link}
            to="/provider/services"
            className="!border-white/30 !bg-white/10 !text-white hover:!bg-white/20"
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Manage listings
          </Button>
        </div>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard
          icon={Clock3}
          label="New requests"
          value={counts.pending ?? 0}
          loading={loading}
          accent="amber"
          index={0}
        />
        <DashboardCard
          icon={Calendar}
          label="Accepted jobs"
          value={counts.accepted ?? 0}
          loading={loading}
          accent="brand"
          index={1}
        />
        <DashboardCard
          icon={PackageCheck}
          label="Completed jobs"
          value={counts.completed ?? 0}
          loading={loading}
          accent="emerald"
          index={2}
        />
        <DashboardCard
          icon={CircleDollarSign}
          label="Total earnings"
          value={`$${(counts.earnings ?? 0).toLocaleString()}`}
          loading={loading}
          accent="indigo"
          index={3}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Recent orders</CardTitle>
              <CardDescription>Latest activity from your customers.</CardDescription>
            </div>
            <Link
              to="/provider/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          {ordersLoading ? (
            <div className="space-y-3">
              {[0, 1].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-800/40">
                  <tr>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">When</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentOrders.map((o) => (
                    <tr key={o.id} className="bg-white dark:bg-slate-900">
                      <td className="px-4 py-3 font-medium">{o.serviceTitle || 'Booking'}</td>
                      <td className="px-4 py-3 text-slate-500">{formatDate(o.createdAt)}</td>
                      <td className="px-4 py-3">
                        <BookingStatus status={o.status} />
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">
                        {o.price != null ? `$${o.price}` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={Calendar}
              title="No orders yet"
              description="Bookings from customers will appear here."
            />
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profile completeness</CardTitle>
            <CardDescription>Complete your profile to attract more customers.</CardDescription>
          </CardHeader>
          <div className="space-y-3">
            {[
              { label: 'Profile photo', done: !!profile?.photoURL },
              { label: 'Business name', done: !!profile?.businessName },
              { label: 'Category', done: !!profile?.category },
              { label: 'Skills', done: (profile?.skills?.length ?? 0) > 0 },
              { label: 'Service area', done: (profile?.serviceArea?.length ?? 0) > 0 },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-sm">
                <CheckCircle2
                  className={
                    item.done
                      ? 'h-4 w-4 text-emerald-500'
                      : 'h-4 w-4 text-slate-300 dark:text-slate-600'
                  }
                />
                <span className={item.done ? '' : 'text-slate-500 dark:text-slate-400'}>{item.label}</span>
              </div>
            ))}
          </div>
          <Link
            to="/provider/edit-profile"
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:underline dark:text-emerald-300"
          >
            Complete profile <ArrowRight className="h-4 w-4" />
          </Link>
        </Card>
      </div>

      <div>
        <CardHeader>
          <div>
            <CardTitle>Your services</CardTitle>
            <CardDescription>Listings you’ve published on the marketplace.</CardDescription>
          </div>
          <Button as={Link} to="/provider/services" variant="secondary" size="sm" rightIcon={<ArrowRight className="h-4 w-4" />}>
            Manage
          </Button>
        </CardHeader>
        {servicesLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
            ))}
          </div>
        ) : myServices.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myServices.map((s) => (
              <Link key={s.id} to={`/provider/services/${s.id}`}>
                <Card className="group flex h-full flex-col gap-3 transition hover:-translate-y-0.5 hover:shadow-soft">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">{s.category}</span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 capitalize dark:bg-emerald-900/40 dark:text-emerald-300">
                      {s.status}
                    </span>
                  </div>
                  <p className="text-base font-semibold">{s.title}</p>
                  <p className="text-xs text-slate-500">
                    {s.reviewCount ?? 0} review{(s.reviewCount ?? 0) === 1 ? '' : 's'}
                  </p>
                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <p className="text-sm font-semibold">{s.price != null ? `From $${s.price}` : 'Price on request'}</p>
                    <span className="text-brand-600 opacity-0 transition group-hover:opacity-100 dark:text-brand-300">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Briefcase}
            title="No services published"
            description="Publish your first listing and start getting booked on the marketplace."
            action={
              <Button as={Link} to="/provider/services/add" leftIcon={<Plus className="h-4 w-4" />}>
                Add service
              </Button>
            }
          />
        )}
      </div>

      <Card className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
        <MessageSquareQuote className="h-4 w-4 shrink-0" />
        <p>Joined ServiceHub {formatDate(profile?.createdAt)}.</p>
      </Card>
    </div>
  )
}

export default ProviderDashboardPage
