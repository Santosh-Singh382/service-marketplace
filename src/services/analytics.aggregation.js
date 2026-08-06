// Analytics aggregation service — computes a full dashboard snapshot from raw
// Firestore collections. Every metric (totals, trends, daily series,
// breakdowns and recent activity) is derived in a single parallel fetch, then
// cached in `settings/dashboard-analytics` for durable reports and a
// "last updated" timestamp.
//
// Queries deliberately use plain `where` filters and do the heavy lifting
// client-side so no composite indexes are required (project convention).

import {
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import {
  BOOKING_STATUS,
  BOOKING_STATUS_LABELS,
  COLLECTIONS,
  DASHBOARD_ANALYTICS_DOC,
  ROLES,
  SERVICE_STATUS,
  SETTINGS_DOC,
  SUPPORT_STATUS,
  SUPPORT_STATUS_LABELS,
  VERIFICATION_STATUS,
} from '../constants'

const DAY_MS = 24 * 60 * 60 * 1000
export const TREND_DAYS = 30

const mapDoc = (d) => ({ id: d.id, ...d.data() })

const toMillis = (value) => (value?.toMillis?.() ?? (value ? new Date(value).getTime() : null)) || null

const startOfDay = (date) => {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

const addDays = (date, days) => new Date(date.getTime() + days * DAY_MS)

const dayKey = (date) => {
  const d = new Date(date)
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

const dayLabel = (date) =>
  new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const growthPct = (current, previous) => {
  if (!previous) return current > 0 ? 100 : 0
  return Math.round(((current - previous) / previous) * 100)
}

const groupCount = (list, keyFn) => {
  const map = new Map()
  list.forEach((item) => {
    const key = keyFn(item)
    if (key === null || key === undefined || key === '') return
    map.set(key, (map.get(key) ?? 0) + 1)
  })
  return [...map.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
}

const fillDaily = (list, valueGetter, days = TREND_DAYS) => {
  const buckets = []
  const indexByKey = new Map()
  const todayStart = startOfDay(new Date())
  for (let i = days - 1; i >= 0; i -= 1) {
    const day = addDays(todayStart, -i)
    const key = dayKey(day)
    indexByKey.set(key, buckets.length)
    buckets.push({ key, label: dayLabel(day), value: 0 })
  }
  list.forEach((item) => {
    const millis = toMillis(item.createdAt)
    if (!millis) return
    const index = indexByKey.get(dayKey(startOfDay(new Date(millis))))
    if (index != null) buckets[index].value += Number(valueGetter(item)) || 0
  })
  return buckets
}

const fillWeekdays = (list) => {
  const buckets = WEEKDAY_LABELS.map((label, index) => ({ label, value: 0, key: index }))
  list.forEach((item) => {
    const millis = toMillis(item.createdAt)
    if (!millis) return
    buckets[new Date(millis).getDay()].value += 1
  })
  return buckets
}

const buildRecent = ({ users, services, bookings, reviews }) => {
  const events = [
    ...users.map((u) => ({
      kind: 'user',
      id: u.id,
      title: u.name || 'New user',
      sub: u.email || u.role,
      createdAt: u.createdAt,
    })),
    ...services.map((s) => ({
      kind: 'service',
      id: s.id,
      title: s.title || 'New service',
      sub: s.providerName || 'Provider',
      createdAt: s.createdAt,
    })),
    ...bookings.map((b) => ({
      kind: 'booking',
      id: b.id,
      title: b.serviceTitle || 'New booking',
      sub: `${b.customerName || 'Customer'} · ${b.status || ''}`,
      createdAt: b.createdAt,
    })),
    ...reviews.map((r) => ({
      kind: 'review',
      id: r.id,
      title: r.serviceTitle || 'New review',
      sub: `${Number(r.rating) || 0} stars`,
      createdAt: r.createdAt,
    })),
  ]
  return events
    .filter((e) => toMillis(e.createdAt))
    .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
    .slice(0, 10)
}

/**
 * Compute a complete analytics snapshot from raw collection documents.
 * Exported separately so the dashboard can recompute without refetching.
 */
export const computeSnapshot = ({ users, services, bookings, reviews, tickets }) => {
  const generatedAt = new Date()
  const todayStart = startOfDay(generatedAt).getTime()
  const windowStart = todayStart - (TREND_DAYS - 1) * DAY_MS
  const prevWindowEnd = windowStart - DAY_MS
  const prevWindowStart = prevWindowEnd - (TREND_DAYS - 1) * DAY_MS

  const inCurrent = (item) => {
    const m = toMillis(item.createdAt)
    return m != null && m >= windowStart && m <= todayStart + DAY_MS
  }
  const inPrevious = (item) => {
    const m = toMillis(item.createdAt)
    return m != null && m >= prevWindowStart && m <= prevWindowEnd
  }
  const revenueOf = (b) => Number(b.price) || 0

  const customers = users.filter((u) => u.role === ROLES.CUSTOMER)
  const providers = users.filter((u) => u.role === ROLES.PROVIDER)
  const completed = bookings.filter((b) => b.status === BOOKING_STATUS.COMPLETED)
  const pendingBookings = bookings.filter((b) => b.status === BOOKING_STATUS.PENDING)
  const activeServices = services.filter((s) => s.status !== SERVICE_STATUS.ARCHIVED)
  const totalRevenue = completed.reduce((sum, b) => sum + revenueOf(b), 0)

  const currentRevenue = completed.filter(inCurrent).reduce((sum, b) => sum + revenueOf(b), 0)
  const previousRevenue = completed.filter(inPrevious).reduce((sum, b) => sum + revenueOf(b), 0)
  const rated = reviews.length
    ? reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length
    : 0

  const revenueByCategory = groupCount(activeServices, (s) => s.category)
    .map((row) => {
      const value = activeServices
        .filter((s) => s.category === row.label)
        .reduce((sum, s) => sum + (Number(s.priceFrom) || Number(s.price) || 0), 0)
      return { ...row, value }
    })
    .sort((a, b) => b.value - a.value)

  const avgRatingByCategory = groupCount(activeServices, (s) => s.category)
    .map((row) => {
      const list = activeServices.filter((s) => s.category === row.label)
      const sum = list.reduce((acc, s) => acc + (Number(s.rating) || 0), 0)
      return { ...row, value: Number((sum / Math.max(1, list.length)).toFixed(2)) }
    })
    .sort((a, b) => b.value - a.value)

  const topServices = groupCount(bookings, (b) => b.serviceTitle).slice(0, 6)
  const topProviders = groupCount(completed, (b) => b.providerName).slice(0, 6)
  const topCategories = groupCount(activeServices, (s) => s.category).slice(0, 6)

  const bookingStages = [
    { label: 'Requested', value: bookings.length },
    { label: 'Accepted', value: bookings.filter((b) => b.status === BOOKING_STATUS.ACCEPTED).length },
    { label: 'Completed', value: completed.length },
    { label: 'Rated', value: reviews.length },
  ]

  return {
    generatedAt,
    totals: {
      users: users.length,
      customers: customers.length,
      providers: providers.length,
      pendingProviders: providers.filter(
        (u) => !u.verificationStatus || u.verificationStatus === VERIFICATION_STATUS.PENDING
      ).length,
      blockedUsers: users.filter((u) => u.status === 'blocked').length,
      services: services.length,
      activeServices: activeServices.length,
      bookings: bookings.length,
      completed: completed.length,
      pendingBookings: pendingBookings.length,
      accepted: bookings.filter((b) => b.status === BOOKING_STATUS.ACCEPTED).length,
      cancelled: bookings.filter((b) => b.status === BOOKING_STATUS.CANCELLED).length,
      reviews: reviews.length,
      avgRating: Number(rated.toFixed(2)),
      revenue: totalRevenue,
      conversionRate: bookings.length
        ? Number(((completed.length / bookings.length) * 100).toFixed(1))
        : 0,
      openTickets: tickets.filter(
        (t) => t.status === SUPPORT_STATUS.OPEN || t.status === SUPPORT_STATUS.IN_PROGRESS
      ).length,
    },
    trends: {
      users: growthPct(users.filter(inCurrent).length, users.filter(inPrevious).length),
      providers: growthPct(providers.filter(inCurrent).length, providers.filter(inPrevious).length),
      services: growthPct(services.filter(inCurrent).length, services.filter(inPrevious).length),
      bookings: growthPct(bookings.filter(inCurrent).length, bookings.filter(inPrevious).length),
      completed: growthPct(completed.filter(inCurrent).length, completed.filter(inPrevious).length),
      reviews: growthPct(reviews.filter(inCurrent).length, reviews.filter(inPrevious).length),
      revenue: growthPct(currentRevenue, previousRevenue),
    },
    series: {
      bookingsByDay: fillDaily(bookings, () => 1),
      revenueByDay: fillDaily(completed, (b) => revenueOf(b)),
      usersByDay: fillDaily(users, () => 1),
      bookingsByWeekday: fillWeekdays(bookings),
    },
    breakdowns: {
      usersByRole: [ROLES.CUSTOMER, ROLES.PROVIDER, ROLES.ADMIN]
        .map((role) => ({ label: role, value: users.filter((u) => u.role === role).length }))
        .filter((d) => d.value > 0),
      bookingsByStatus: Object.values(BOOKING_STATUS)
        .map((status) => ({
          label: BOOKING_STATUS_LABELS[status],
          value: bookings.filter((b) => b.status === status).length,
        }))
        .filter((d) => d.value > 0),
      servicesByCategory: groupCount(activeServices, (s) => s.category),
      revenueByCategory,
      avgRatingByCategory,
      topServices,
      topProviders,
      topCategories,
      bookingStages,
    },
    recent: buildRecent({ users, services, bookings, reviews }),
    tickets: {
      list: tickets.sort((a, b) => (toMillis(b.createdAt) ?? 0) - (toMillis(a.createdAt) ?? 0)),
      byStatus: Object.values(SUPPORT_STATUS)
        .map((status) => ({
          label: SUPPORT_STATUS_LABELS[status],
          value: tickets.filter((t) => t.status === status).length,
        }))
        .filter((d) => d.value > 0),
      open: tickets.filter(
        (t) => t.status === SUPPORT_STATUS.OPEN || t.status === SUPPORT_STATUS.IN_PROGRESS
      ),
    },
  }
}

/** Fetch every raw document the dashboard needs in a single parallel pass. */
export const fetchDashboardData = async () => {
  const [usersSnap, servicesSnap, bookingsSnap, reviewsSnap, ticketsSnap] = await Promise.all([
    getDocs(collection(db, COLLECTIONS.USERS)),
    getDocs(collection(db, COLLECTIONS.SERVICES)),
    getDocs(collection(db, COLLECTIONS.BOOKINGS)),
    getDocs(collection(db, COLLECTIONS.REVIEWS)),
    getDocs(collection(db, COLLECTIONS.SUPPORT)),
  ])
  return computeSnapshot({
    users: usersSnap.docs.map(mapDoc),
    services: servicesSnap.docs.map(mapDoc),
    bookings: bookingsSnap.docs.map(mapDoc),
    reviews: reviewsSnap.docs.map(mapDoc),
    tickets: ticketsSnap.docs.map(mapDoc),
  })
}

/** Read the cached snapshot + last-updated timestamp (best effort). */
export const readDashboardCache = async () => {
  const ref = doc(db, COLLECTIONS.SETTINGS, DASHBOARD_ANALYTICS_DOC)
  const snap = await getDoc(ref)
  if (!snap.exists()) return null
  const data = snap.data()
  return {
    snapshot: data.snapshot ?? null,
    updatedAt: data.updatedAt ?? null,
  }
}

/** Persist the latest snapshot so reports and dashboards share one source. */
export const writeDashboardCache = async (snapshot) => {
  const ref = doc(db, COLLECTIONS.SETTINGS, DASHBOARD_ANALYTICS_DOC)
  await setDoc(
    ref,
    { snapshot, updatedAt: serverTimestamp(), generatedAt: new Date() },
    { merge: true }
  )
}

export { SETTINGS_DOC as ANALYTICS_CACHE_COLLECTION, DASHBOARD_ANALYTICS_DOC as ANALYTICS_CACHE_DOC }
