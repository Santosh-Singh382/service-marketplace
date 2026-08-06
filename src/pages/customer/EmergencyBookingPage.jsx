// EmergencyBookingPage (customer) — one-tap urgent booking: pick an emergency
// category, set your location, and get matched to the nearest available
// provider instantly. Creates an emergency-priority booking + notification.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertTriangle, MapPin, Siren, Zap } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import { useLocation as useAppLocation } from '../../context/LocationContext'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import LocationPicker from '../../components/maps/LocationPicker'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { EMERGENCY_CATEGORIES } from '../../constants'
import { createEmergencyBooking, findEmergencyProviders } from '../../services/emergencyService'
import { formatCurrency } from '../../utils'

const fieldClass =
  'input-field w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500'

const EmergencyBookingPage = () => {
  const { profile } = useAuth()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { location, detect, status, setLocation } = useAppLocation()

  const [category, setCategory] = useState('Electrician')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [matches, setMatches] = useState([])
  const [searching, setSearching] = useState(false)
  const [booking, setBooking] = useState(null)

  const useMyLocation = async () => {
    const coords = await detect()
    if (coords?.address) setAddress(coords.address)
  }

  const handleSearch = async () => {
    if (!location?.lat) {
      toast.error(t('emergency.setLocationError'))
      return
    }
    setSearching(true)
    try {
      const result = await findEmergencyProviders({ category, ...location, radiusKm: 20 })
      setMatches(result)
      if (result.length === 0) {
        toast.error(t('emergency.noProvidersError'))
      }
    } catch (error) {
      toast.error(error?.message || t('emergency.findProvidersError'))
    } finally {
      setSearching(false)
    }
  }

  const handleBook = async (match) => {
    if (!phone.trim()) {
      toast.error(t('emergency.phoneRequired'))
      return
    }
    setBooking(match)
    try {
      const result = await createEmergencyBooking({
        customer: profile,
        provider: match.provider,
        service: match.service,
        location: { ...location, address: address || location.address },
        phone,
        notes,
      })
      toast.success(t('emergency.requestSentToast'))
      navigate(`/customer/bookings/${result.id}`, { replace: true })
    } catch (error) {
      setBooking(null)
      toast.error(error?.message || t('emergency.requestFailed'))
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300">
            <Siren className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              {t('emergency.title')}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t('emergency.subtitle')}
            </p>
          </div>
        </div>
      </motion.div>

      {!profile ? (
        <EmptyState
          icon={AlertTriangle}
          title={t('emergency.signInTitle')}
          description={t('emergency.signInDesc')}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Request setup */}
          <Card className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {t('emergency.emergencyCategory')}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {EMERGENCY_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                      category === cat
                        ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-200'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {t('emergency.yourLocation')}
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  loading={status === 'locating'}
                  onClick={useMyLocation}
                  leftIcon={<MapPin className="h-3.5 w-3.5" />}
                >
                  {t('emergency.useLocationFirst')}
                </Button>
              </div>
              <LocationPicker value={location} onChange={setLocation} label={t('emergency.locationLabel')} />
              <Input
                className="mt-3"
                label={t('emergency.address')}
                placeholder={t('emergency.addressPlaceholder')}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <Input
              label={t('emergency.contactNumber')}
              type="tel"
              placeholder="+1 555 000 0000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                {t('emergency.notes')} <span className="font-normal text-slate-400">{t('emergency.optional')}</span>
              </label>
              <textarea
                rows={3}
                className={fieldClass}
                placeholder={t('emergency.notesPlaceholder')}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <Button fullWidth loading={searching} onClick={handleSearch} leftIcon={<Zap className="h-4 w-4" />}>
              {t('emergency.findProviders')}
            </Button>
          </Card>

          {/* Results */}
          <div className="space-y-4">
            {matches.length === 0 && !searching && (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center text-sm text-slate-400 dark:border-slate-800">
                {t('emergency.resultsHint')}
              </div>
            )}

            {searching && <LoadingSpinner label={t('emergency.searching')} />}

            {matches.map((match) => (
              <Card key={match.service.id} className="flex items-start justify-between gap-4 p-5">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white">
                    {match.provider.businessName || match.provider.name || t('emergency.provider')}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {match.service.title} · {formatCurrency(match.service.price)}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                    <MapPin className="h-3 w-3" /> {t('emergency.kmAway', { distance: match.distanceKm.toFixed(1) })}
                  </p>
                </div>
                <Button
                  size="sm"
                  loading={booking?.service.id === match.service.id}
                  onClick={() => handleBook(match)}
                >
                  {t('emergency.requestNow')}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default EmergencyBookingPage
