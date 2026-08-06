// SavedLocationsPage — manage your current location and saved locations.
// Detecting your location lets the marketplace filter providers by service
// radius and powers emergency booking.

import { motion } from 'framer-motion'
import { Bookmark, LocateFixed, MapPin, Navigation, Trash2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useLocation as useAppLocation } from '../../context/LocationContext'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import EmptyState from '../../components/EmptyState'
import MapView from '../../components/maps/MapView'

const SavedLocationsPage = () => {
  const { t } = useTranslation()
  const {
    location,
    savedLocations,
    status,
    error,
    detect,
    saveCurrent,
    removeSavedLocation,
    useSaved: applySavedLocation,
    clear,
  } = useAppLocation()

  const handleDetect = async () => {
    const coords = await detect()
    if (coords) toast.success(t('locations.updated'))
  }

  const handleSave = () => {
    const entry = saveCurrent()
    toast.success(entry ? t('locations.saved') : t('locations.setFirst'))
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
            <MapPin className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              {t('locations.title')}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t('locations.subtitle2')}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Current location */}
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300">
              <LocateFixed className="h-5 w-5" />
            </span>
            <div>
              <p className="font-bold text-slate-900 dark:text-white">{t('locations.currentLocation')}</p>
              <p className="mt-0.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
                {location?.address || t('locations.noneSet')}
              </p>
              {location?.lat != null && (
                <p className="mt-0.5 font-mono text-xs text-slate-400">
                  {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                </p>
              )}
              {error && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{error}</p>}
            </div>
          </div>
          <div className="flex gap-2">
            {location && (
              <Button variant="ghost" size="sm" onClick={clear}>
                {t('locations.clear')}
              </Button>
            )}
            <Button size="sm" loading={status === 'locating'} onClick={handleDetect} leftIcon={<Navigation className="h-3.5 w-3.5" />}>
              {t('locations.detect')}
            </Button>
            <Button variant="secondary" size="sm" onClick={handleSave} leftIcon={<Bookmark className="h-3.5 w-3.5" />}>
              {t('locations.saveCurrent')}
            </Button>
          </div>
        </div>
        <div className="mt-4">
          <MapView center={location} markers={location ? [{ ...location, tone: 'customer', title: t('locations.youAreHere') }] : []} zoom={13} className="h-56" />
        </div>
      </Card>

      {/* Saved list */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">
          {t('locations.savedTitle')}
        </h2>
        {savedLocations.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title={t('locations.empty')}
            description={t('locations.emptyDesc2')}
          />
        ) : (
          <div className="grid gap-3">
            {savedLocations.map((saved) => (
              <Card key={saved.id} className="flex items-center gap-3 p-4">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                  <MapPin className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                    {saved.label}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{saved.address}</p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => applySavedLocation(saved)}>
                  {t('locations.use')}
                </Button>
                <button
                  type="button"
                  aria-label="Remove saved location"
                  onClick={() => removeSavedLocation(saved.id)}
                  className="rounded-full p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default SavedLocationsPage
