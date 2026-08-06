// LocationContext — global access to the user's current location and saved
// locations. The current location is persisted to localStorage so it survives
// refreshes, and the provider of this context is mounted above the router.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { STORAGE_KEYS } from '../constants'
import {
  detectCurrentLocation,
  loadSavedLocations,
  persistSavedLocations,
  reverseGeocode,
} from '../services/locationService'

const LocationContext = createContext(null)

const readStoredLocation = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.LOCATION)
    const parsed = raw ? JSON.parse(raw) : null
    return parsed && parsed.lat != null ? parsed : null
  } catch {
    return null
  }
}

export const LocationProvider = ({ children }) => {
  const [location, setLocationState] = useState(readStoredLocation)
  const [savedLocations, setSavedLocations] = useState(loadSavedLocations)
  const [status, setStatus] = useState('idle') // idle | locating | error
  const [error, setError] = useState(null)

  useEffect(() => {
    persistSavedLocations(savedLocations)
  }, [savedLocations])

  const setLocation = useCallback(async (coords, { resolveAddress = true } = {}) => {
    if (!coords || coords.lat == null || coords.lng == null) return null
    const next = {
      lat: Number(coords.lat),
      lng: Number(coords.lng),
      address: coords.address ?? '',
    }
    if (resolveAddress && !next.address) {
      try {
        next.address = await reverseGeocode(next)
      } catch {
        next.address = `${next.lat.toFixed(5)}, ${next.lng.toFixed(5)}`
      }
    }
    setLocationState(next)
    window.localStorage.setItem(STORAGE_KEYS.LOCATION, JSON.stringify(next))
    return next
  }, [])

  /** Detect the device location and store it as the current location. */
  const detect = useCallback(async () => {
    setStatus('locating')
    setError(null)
    try {
      const coords = await detectCurrentLocation()
      const next = await setLocation(coords)
      setStatus('idle')
      return next
    } catch (err) {
      setStatus('error')
      setError(err?.message || 'Could not determine your location.')
      return null
    }
  }, [setLocation])

  /** Save the current location into the saved-locations list. */
  const saveCurrent = useCallback(
    (label = '') => {
      if (!location) return null
      const entry = {
        ...location,
        label: label || location.address || 'Saved location',
        id: `${Date.now()}`,
      }
      const existing = savedLocations.find(
        (s) => s.lat === entry.lat && s.lng === entry.lng
      )
      setSavedLocations((list) =>
        existing ? list : [{ ...entry }, ...list].slice(0, 8)
      )
      return entry
    },
    [location, savedLocations]
  )

  const removeSavedLocation = useCallback((id) => {
    setSavedLocations((list) => list.filter((s) => s.id !== id))
  }, [])

  /** Use a saved location as the current location. */
  const useSaved = useCallback(
    (entry) => {
      if (entry) setLocationState({ lat: entry.lat, lng: entry.lng, address: entry.address })
    },
    []
  )

  const clear = useCallback(() => {
    setLocationState(null)
    window.localStorage.removeItem(STORAGE_KEYS.LOCATION)
  }, [])

  const value = useMemo(
    () => ({
      location,
      savedLocations,
      status,
      error,
      detect,
      setLocation,
      saveCurrent,
      removeSavedLocation,
      useSaved,
      clear,
    }),
    [location, savedLocations, status, error, detect, setLocation, saveCurrent, removeSavedLocation, useSaved, clear]
  )

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
}

export const useLocation = () => {
  const ctx = useContext(LocationContext)
  if (!ctx) throw new Error('useLocation must be used within a <LocationProvider>.')
  return ctx
}

export default LocationContext
