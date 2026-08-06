// Location service — browser Geolocation + geocoding helpers.
//
// Two providers are supported:
//  - Google Maps (Geocoding API) when VITE_GOOGLE_MAPS_API_KEY is configured.
//  - OpenStreetMap Nominatim as a free, key-less fallback.
//
// Distance calculations use the haversine formula and are used by the service
// area radius filter and the emergency matcher.

import { getUserById } from './userService'

const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

const toNumber = (value) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : null
}

/** Whether a coordinate pair is valid (lat in [-90,90], lng in [-180,180]). */
export const isValidCoords = (lat, lng) => {
  const la = toNumber(lat)
  const ln = toNumber(lng)
  return la !== null && ln !== null && la >= -90 && la <= 90 && ln >= -180 && ln <= 180
}

const nominatim = async (url) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error(`Geocoding request failed (${response.status})`)
    return await response.json()
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Resolve the current device location via the Geolocation API.
 * @returns {Promise<{ lat: number, lng: number, accuracy?: number }>}
 */
export const detectCurrentLocation = (options = {}) =>
  new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocation is not supported by this browser.'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        }),
      (error) => {
        const messages = {
          1: 'Location permission was denied. Allow access to use your current location.',
          2: 'Your location is unavailable right now. Try again in a moment.',
          3: 'Locating timed out. Check your connection and try again.',
        }
        reject(new Error(messages[error.code] || 'Could not determine your location.'))
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000, ...options }
    )
  })

/**
 * Reverse-geocode coordinates into a human-readable address.
 * @param {{ lat: number, lng: number }} coords
 * @returns {Promise<string>}
 */
export const reverseGeocode = async ({ lat, lng }) => {
  if (!isValidCoords(lat, lng)) throw new Error('Invalid coordinates.')
  if (GOOGLE_KEY) {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_KEY}`
    const data = await nominatim(url)
    if (data.status === 'OK' && data.results?.[0]?.formatted_address) {
      return data.results[0].formatted_address
    }
  }
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
  const data = await nominatim(url)
  return data?.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`
}

/**
 * Geocode a free-text address into coordinates (used by the location picker
 * search box).
 * @param {string} address
 * @returns {Promise<{ lat: number, lng: number, address: string } | null>}
 */
export const geocodeAddress = async (address) => {
  if (!address?.trim()) return null
  if (GOOGLE_KEY) {
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_KEY}`
    const data = await nominatim(url)
    if (data.status === 'OK' && data.results?.[0]?.geometry?.location) {
      return {
        lat: data.results[0].geometry.location.lat,
        lng: data.results[0].geometry.location.lng,
        address: data.results[0].formatted_address,
      }
    }
  }
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
  const data = await nominatim(url)
  const hit = Array.isArray(data) ? data[0] : null
  if (!hit) return null
  return {
    lat: Number(hit.lat),
    lng: Number(hit.lon),
    address: hit.display_name || address,
  }
}

/** Haversine distance between two coordinates, in kilometres. */
export const distanceKm = (from, to) => {
  if (!isValidCoords(from?.lat, from?.lng) || !isValidCoords(to?.lat, to?.lng)) return null
  const R = 6371
  const dLat = ((to.lat - from.lat) * Math.PI) / 180
  const dLng = ((to.lng - from.lng) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((from.lat * Math.PI) / 180) * Math.cos((to.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/** Whether a provider's location is inside the customer's radius. */
export const isWithinRadius = (customer, provider, radiusKm = 10) => {
  const km = distanceKm(customer, provider)
  if (km === null) return false
  return km <= (Number(radiusKm) || 10)
}

/** Whether a provider serves the customer: within the provider's own radius. */
export const providerServes = (customer, provider) => {
  const km = distanceKm(customer, provider)
  if (km === null) return false
  const radius = Number(provider?.serviceRadius) || 0
  return radius > 0 && km <= radius
}

/**
 * Fetch the user profiles for every provider behind a list of services so
 * their `location` + `serviceRadius` can power real distance filtering.
 * @param {Array<{ providerId?: string }>} services
 * @returns {Promise<Map<string, object>>}
 */
export const loadProviderLocations = async (services = []) => {
  const ids = [...new Set(services.map((s) => s.providerId).filter(Boolean))]
  const profiles = await Promise.all(ids.map((id) => getUserById(id).catch(() => null)))
  return new Map(profiles.filter(Boolean).map((profile) => [profile.id, profile]))
}

// ----- localStorage helpers for saved locations -----

export const loadSavedLocations = () => {
  try {
    const raw = window.localStorage.getItem('sm-saved-locations')
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

export const persistSavedLocations = (list) => {
  window.localStorage.setItem('sm-saved-locations', JSON.stringify(list.slice(0, 8)))
}
