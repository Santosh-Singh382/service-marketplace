// Emergency service — matches a customer's urgent request to nearby providers
// offering the relevant service, then raises a high-priority booking with an
// instant notification to the matched providers.

import { getAllServices } from './serviceService'
import { getUserById } from './userService'
import { createBooking } from './bookingService'
import { isActiveServiceStatus, BOOKING_PRIORITY } from '../constants'
import { distanceKm, isWithinRadius, providerServes } from './locationService'

// Emergency categories exposed on the emergency page, mapped to the service
// categories + keywords they accept.
export const EMERGENCY_CATEGORY_MATCH = {
  Electrician: { categories: ['Electrician', 'Electrical'], keywords: ['electric', 'wiring', 'power'] },
  Plumbing: { categories: ['Plumbing'], keywords: ['plumb', 'pipe', 'leak', 'water'] },
  Medical: {
    categories: ['Medical', 'Health', 'Doctor', 'Nursing', 'Ambulance'],
    keywords: ['medical', 'nurse', 'doctor', 'first aid', 'emergency', 'care'],
  },
  Locksmith: {
    categories: ['Locksmith', 'Security', 'Carpenter'],
    keywords: ['lock', 'key', 'security'],
  },
}

const normalize = (value = '') => String(value).toLowerCase()

const matchesEmergencyCategory = (service, category) => {
  const rule = EMERGENCY_CATEGORY_MATCH[category]
  if (!rule) return false
  if (rule.categories.includes(service.category)) return true
  const text = normalize(`${service.title} ${service.description}`)
  return rule.keywords.some((keyword) => text.includes(keyword))
}

/**
 * Find providers who can handle an emergency request near the customer.
 * @param {{ category: string, lat: number, lng: number, radiusKm?: number }} params
 * @returns {Promise<Array<{ service, provider, distanceKm }>>}
 */
export const findEmergencyProviders = async ({ category, lat, lng, radiusKm = 20 }) => {
  if (!lat || !lng) throw new Error('Your location is required to find nearby help.')
  const services = (await getAllServices()).filter(
    (s) => isActiveServiceStatus(s.status) && matchesEmergencyCategory(s, category)
  )

  // Fetch each provider profile so we can read their working location + radius.
  const withProviders = await Promise.all(
    services.map(async (service) => {
      const provider = await getUserById(service.providerId).catch(() => null)
      return { service, provider }
    })
  )

  return withProviders
    .filter(({ provider }) => {
      if (!provider) return false
      const providerLoc = provider.location
      if (!providerLoc?.lat || !providerLoc?.lng) return false
      // Prefer the provider's own service radius; fall back to the request radius.
      return providerServes({ lat, lng }, provider) || isWithinRadius({ lat, lng }, providerLoc, radiusKm)
    })
    .map(({ service, provider }) => ({
      service,
      provider,
      distanceKm: distanceKm({ lat, lng }, provider.location),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
}

/**
 * Create an emergency booking against the best-matching provider and notify
 * them instantly (see createBooking for the notification).
 */
export const createEmergencyBooking = async ({
  customer,
  provider,
  service,
  location,
  phone,
  notes = '',
}) => {
  if (!customer?.id) throw new Error('Please sign in as a customer first.')
  if (!provider || !service) throw new Error('No available provider found.')
  if (!location?.lat || !location?.lng) throw new Error('Your location is required.')
  if (!phone?.trim()) throw new Error('Please provide a contact number.')

  const now = new Date()
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`
  const nowTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return createBooking({
    serviceId: service.id,
    serviceTitle: service.title,
    providerId: provider.id,
    providerName: provider.businessName || provider.name || 'Service provider',
    customerId: customer.id,
    customerName: customer.name,
    bookingDate: todayIso,
    bookingTime: nowTime,
    address: location.address || `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`,
    phone,
    notes: `🚨 EMERGENCY REQUEST — ${notes || 'Immediate assistance required.'}`,
    price: service.price,
    priority: BOOKING_PRIORITY.EMERGENCY,
    location: { lat: location.lat, lng: location.lng, address: location.address ?? '' },
  })
}
