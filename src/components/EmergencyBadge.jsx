// EmergencyBadge — pulsing "Emergency" pill used to flag urgent bookings in
// the provider's request queue and booking details.

import { Siren } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const EmergencyBadge = ({ className = '' }) => {
  const { t } = useTranslation()
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white ${className}`}
    >
      <Siren className="h-3 w-3 animate-pulse" />
      {t('booking.emergencyBadge')}
    </span>
  )
}

export default EmergencyBadge
