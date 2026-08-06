// Recommendation engine — personalises the marketplace's "Recommended for
// you" row from three signals: booking history, saved services and
// recently-viewed listings. Signals are combined into category weights and
// scored against the active service catalogue.

import { STORAGE_KEYS } from '../constants'
import { getCustomerBookings } from './bookingService'
import { getServiceById } from './serviceService'

const MAX_RECENT = 12

const readRecentlyViewed = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.RECENTLY_VIEWED)
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

const writeRecentlyViewed = (list) => {
  window.localStorage.setItem(STORAGE_KEYS.RECENTLY_VIEWED, JSON.stringify(list.slice(0, MAX_RECENT)))
}

/** Record that a customer looked at a service listing. */
export const recordServiceView = (serviceId) => {
  if (!serviceId) return
  const list = readRecentlyViewed().filter((entry) => entry.id !== serviceId)
  writeRecentlyViewed([{ id: serviceId, viewedAt: Date.now() }, ...list])
}

/** Recently-viewed service ids, newest first. */
export const getRecentlyViewedIds = () => readRecentlyViewed().map((entry) => entry.id)

/**
 * Build a ranked list of preferred categories for a customer by combining
 * their booking history, saved services and recently-viewed listings.
 * Recent activity weighs more than older activity.
 * @param {string} customerId
 * @param {string[]} savedServiceIds
 * @returns {Promise<{ categories: string[], serviceIds: string[] }>}
 */
export const getRecommendationProfile = async (customerId, savedServiceIds = []) => {
  const weightById = new Map()

  const bump = (id, weight) => {
    weightById.set(id, (weightById.get(id) ?? 0) + weight)
  }

  const addServiceIds = (ids, weight) => {
    ids.forEach((id) => bump(id, weight))
  }

  const recentlyViewed = readRecentlyViewed()
  recentlyViewed.forEach((entry, index) => {
    bump(entry.id, Math.max(1, MAX_RECENT - index) / 2)
  })
  addServiceIds(savedServiceIds, 2)

  let bookingServiceIds = []
  if (customerId) {
    const bookings = await getCustomerBookings(customerId).catch(() => [])
    bookingServiceIds = [...new Set(bookings.map((b) => b.serviceId).filter(Boolean))]
  }
  addServiceIds(bookingServiceIds, 1.5)

  const rankedIds = [...weightById.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id)
    .slice(0, 12)

  const categories = []
  for (const id of rankedIds) {
    const service = await getServiceById(id).catch(() => null)
    if (service?.category && !categories.includes(service.category)) categories.push(service.category)
  }

  return { categories, serviceIds: rankedIds }
}

/**
 * Rank the active catalogue against a recommendation profile.
 * @param {Array<{ id, category, rating?, reviewCount? }>} services
 * @param {{ categories: string[], serviceIds: string[] }} profile
 * @returns {Array} ranked services (not mutated)
 */
export const rankServices = (services = [], profile = {}) => {
  const preferred = new Set(profile.categories ?? [])
  const signalIds = new Set(profile.serviceIds ?? [])
  return [...services]
    .map((service) => ({
      ...service,
      recommendationScore:
        (signalIds.has(service.id) ? 6 : 0) +
        (preferred.has(service.category) ? 4 : 0) +
        (Number(service.rating) || 0) * 2 +
        Math.log1p(Number(service.reviewCount) || 0),
    }))
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
}
