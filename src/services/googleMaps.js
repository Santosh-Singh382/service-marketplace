// Google Maps loader — lazily loads the Maps JavaScript API exactly once.
// Only used when VITE_GOOGLE_MAPS_API_KEY is configured.

const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

let loaderPromise = null

/** @returns {Promise<typeof window.google.maps>} */
export const loadGoogleMaps = () => {
  if (!GOOGLE_KEY) return Promise.reject(new Error('No Google Maps API key configured.'))
  if (window.google?.maps) return Promise.resolve(window.google.maps)
  if (loaderPromise) return loaderPromise

  loaderPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-gmaps]')
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google.maps))
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Maps.')))
      return
    }
    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_KEY}&libraries=places&v=weekly`
    script.async = true
    script.defer = true
    script.dataset.gmaps = '1'
    script.onload = () => resolve(window.google.maps)
    script.onerror = () => {
      loaderPromise = null
      reject(new Error('Failed to load Google Maps.'))
    }
    document.head.appendChild(script)
  })
  return loaderPromise
}

export const hasGoogleMapsKey = Boolean(GOOGLE_KEY)
