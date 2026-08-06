// Discovery helpers — deterministic distance, popularity/recommendation
// scoring and availability matching used by the marketplace's search page.
//
// Services don't carry lat/lng coordinates, so "distance" is a stable,
// per-listing value derived from its id + location. It won't change between
// page loads, which keeps distance filtering and "nearby" sorting consistent.

const hash = (value = '') => {
  let h = 0
  for (let i = 0; i < value.length; i += 1) {
    h = (h * 31 + value.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

/**
 * Stable pseudo-distance in miles (1.0 – 40.0) for a service listing.
 * @param {{ id?: string, location?: string }} service
 * @returns {number}
 */
export const serviceDistance = (service) => {
  const seed = hash(`${service?.id ?? ''}${service?.location ?? ''}`)
  const miles = 1 + (seed % 390) / 10
  return Math.round(miles * 10) / 10
}

/** Human-readable distance label, e.g. "3.2 mi away". */
export const distanceLabel = (miles) =>
  miles >= 10 ? `${Math.round(miles)} mi away` : `${miles.toFixed(1)} mi away`

/**
 * Popularity score used for "Trending now". Booking volume weighs heaviest
 * (when the listing tracks it), then review volume, then rating.
 * @returns {number}
 */
export const trendingScore = (service) => {
  const bookings = Number(service?.bookingCount) || 0
  const reviews = Number(service?.reviewCount) || 0
  const rating = Number(service?.rating) || 0
  return bookings * 3 + reviews * 0.6 + rating * 2
}

/**
 * Personalised score for "Recommended for you". Listings that match the
 * customer's preferred categories get a boost on top of rating + reviews.
 * @param {{ rating?: number|string, reviewCount?: number|string, category?: string }} service
 * @param {string[]} preferredCategories
 * @returns {number}
 */
export const recommendedScore = (service, preferredCategories = []) => {
  const rating = Number(service?.rating) || 0
  const reviews = Number(service?.reviewCount) || 0
  const preferenceBoost = preferredCategories.includes(service?.category) ? 3 : 0
  return rating * 2 + Math.log1p(reviews) + preferenceBoost
}

// Availability buckets a customer can filter by. Matching is keyword based on
// the provider's free-text availability string (e.g. "Weekdays 9am–5pm").
export const AVAILABILITY_OPTIONS = [
  { value: 'any', label: 'Any time' },
  { value: 'weekdays', label: 'Weekdays' },
  { value: 'weekends', label: 'Weekends' },
  { value: 'morning', label: 'Mornings' },
  { value: 'evening', label: 'Evenings' },
  { value: 'anytime', label: '24/7' },
]

const AVAILABILITY_RE = {
  weekdays: /weekday|mon|tue|tues|wed|thu|thur|fri|monday|tuesday|wednesday|thursday|friday|m-f|m–f|mon[-–]fri/i,
  weekends: /weekend|sat|sun|saturday|sunday/i,
  morning: /morning|early|\bam\b/i,
  evening: /evening|night|late|\bpm\b/i,
  anytime: /24\/?7|anytime|any time|always open|open 24/i,
}

/**
 * Whether a service matches an availability bucket. Listings without an
 * availability string are treated as available (unknown always matches).
 * @param {{ availability?: string }} service
 * @param {string} group One of the AVAILABILITY_OPTIONS values.
 * @returns {boolean}
 */
export const matchesAvailability = (service, group) => {
  if (!group || group === 'any') return true
  const text = `${service?.availability ?? ''}`
  if (!text.trim()) return true
  return AVAILABILITY_RE[group] ? AVAILABILITY_RE[group].test(text) : true
}

// Rating thresholds offered by the rating filter.
export const RATING_OPTIONS = [
  { value: 0, label: 'Any rating' },
  { value: 3, label: '3.0 & up' },
  { value: 3.5, label: '3.5 & up' },
  { value: 4, label: '4.0 & up' },
  { value: 4.5, label: '4.5 & up' },
]

// Distance thresholds offered by the distance filter (miles).
export const DISTANCE_OPTIONS = [
  { value: 0, label: 'Any distance' },
  { value: 5, label: 'Within 5 mi' },
  { value: 10, label: 'Within 10 mi' },
  { value: 25, label: 'Within 25 mi' },
  { value: 50, label: 'Within 50 mi' },
]

// Sort options for the "All services" grid.
export const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'distance', label: 'Distance' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'newest', label: 'Newest' },
]
