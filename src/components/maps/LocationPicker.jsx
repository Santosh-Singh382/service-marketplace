// LocationPicker — map-based address picker used on the booking page and the
// provider profile. Includes a search box (geocoding), "use my location", and
// click-to-place marker selection.

import { useState } from 'react'
import { Loader2, Locate, MapPin, Search } from 'lucide-react'
import { toast } from 'react-hot-toast'
import MapView from './MapView'
import Button from '../common/Button'
import { detectCurrentLocation, geocodeAddress, reverseGeocode } from '../../services/locationService'

const LocationPicker = ({
  value = null,
  onChange,
  extraMarkers = [],
  className = '',
  label = 'Choose a location on the map',
}) => {
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [locating, setLocating] = useState(false)

  const handlePick = async (coords) => {
    if (onChange) onChange({ lat: coords.lat, lng: coords.lng, address: value?.address ?? '' })
    try {
      const address = await reverseGeocode(coords)
      if (onChange) onChange({ lat: coords.lat, lng: coords.lng, address })
    } catch {
      /* keep the picked coordinates even if reverse geocoding fails */
    }
  }

  const handleSearch = async (event) => {
    event.preventDefault()
    if (!query.trim()) return
    setSearching(true)
    try {
      const result = await geocodeAddress(query)
      if (!result) {
        toast.error('No place found for that search.')
        return
      }
      if (onChange) onChange(result)
    } catch {
      toast.error('Search failed. Try again.')
    } finally {
      setSearching(false)
    }
  }

  const handleLocate = async () => {
    setLocating(true)
    try {
      const coords = await detectCurrentLocation()
      const address = await reverseGeocode(coords)
      if (onChange) onChange({ ...coords, address })
    } catch (error) {
      toast.error(error?.message || 'Could not detect your location.')
    } finally {
      setLocating(false)
    }
  }

  const center = value?.lat != null ? { lat: value.lat, lng: value.lng } : null
  const markers = [
    ...(value?.lat != null ? [{ lat: value.lat, lng: value.lng, tone: 'customer', title: 'Selected location' }] : []),
    ...(extraMarkers ?? []),
  ]

  return (
    <div className={className}>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row">
        <form onSubmit={handleSearch} className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search an address or area…"
            className="input-field pl-10"
          />
          {searching && (
            <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-slate-400" />
          )}
        </form>
        <Button
          type="button"
          variant="secondary"
          loading={locating}
          onClick={handleLocate}
          leftIcon={<Locate className="h-4 w-4" />}
        >
          Use my location
        </Button>
      </div>

      <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 sm:h-80">
        <MapView center={center} markers={markers} onPick={handlePick} zoom={14} />
        <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-600 shadow backdrop-blur dark:bg-slate-900/90 dark:text-slate-200">
          <MapPin className="h-3 w-3" /> {label}
        </span>
      </div>

      <div className="mt-3 grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-3">
        <div className="sm:col-span-3">
          <p className="font-semibold text-slate-700 dark:text-slate-200">Address</p>
          <p className="mt-0.5 break-words text-slate-500 dark:text-slate-400">
            {value?.address || 'Click the map to drop a pin.'}
          </p>
        </div>
        <div>
          <p className="font-semibold text-slate-700 dark:text-slate-200">Latitude</p>
          <p className="mt-0.5 font-mono text-slate-500 dark:text-slate-400">
            {value?.lat != null ? value.lat.toFixed(6) : '—'}
          </p>
        </div>
        <div>
          <p className="font-semibold text-slate-700 dark:text-slate-200">Longitude</p>
          <p className="mt-0.5 font-mono text-slate-500 dark:text-slate-400">
            {value?.lng != null ? value.lng.toFixed(6) : '—'}
          </p>
        </div>
      </div>
    </div>
  )
}

export default LocationPicker
