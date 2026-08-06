// BookingVerifyPage — verify a booking from its QR payload. Anyone with the
// payload can confirm the booking matches the live record, which providers
// use on arrival and customers use to double-check.

import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShieldCheck, ShieldX } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import StatusBadge from '../components/admin/StatusBadge'
import { parseBookingPayload, verifyBooking } from '../services/qrService'
import { getBookingById } from '../services/bookingService'
import { formatCurrency } from '../utils'

const BookingVerifyPage = () => {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const [payload, setPayload] = useState(searchParams.get('payload') ?? '')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (searchParams.get('payload')) setPayload(searchParams.get('payload'))
  }, [searchParams])

  const runVerify = async () => {
    const decoded = parseBookingPayload(payload)
    if (!decoded) {
      setResult({ valid: false, reasons: [t('qr.invalidPayload')], decoded: null })
      return
    }
    setLoading(true)
    try {
      const booking = await getBookingById(decoded.id)
      if (!booking) {
        setResult({
          valid: false,
          reasons: [t('qr.noBooking')],
          decoded,
        })
        return
      }
      setResult({ valid: verifyBooking(booking, decoded).valid, reasons: verifyBooking(booking, decoded).reasons, decoded, booking })
    } catch {
      toast.error(t('qr.loadError'))
      setResult({ valid: false, reasons: [t('qr.unreachable')], decoded })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
          <ShieldCheck className="h-7 w-7" />
        </span>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{t('qr.verifyTitle')}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {t('qr.verifyDesc')}
        </p>
      </motion.div>

      <Card className="p-5">
        <textarea
          rows={5}
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
          placeholder={t('qr.payloadPlaceholder')}
          className="input-field w-full font-mono text-xs"
        />
        <Button fullWidth className="mt-4" loading={loading} onClick={runVerify} leftIcon={<ShieldCheck className="h-4 w-4" />}>
          {t('qr.verify')}
        </Button>
        <p className="mt-3 text-center text-xs text-slate-400">
          {t('qr.tip')}
        </p>
      </Card>

      {result && (
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                result.valid
                  ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300'
                  : 'bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300'
              }`}
            >
              {result.valid ? <ShieldCheck className="h-5 w-5" /> : <ShieldX className="h-5 w-5" />}
            </span>
            <div>
              <p className="font-bold text-slate-900 dark:text-white">
                {result.valid ? t('qr.valid') : t('qr.invalid')}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {result.valid ? t('qr.validDesc') : t('qr.invalidDesc')}
              </p>
            </div>
          </div>

          {result.booking && (
            <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-900">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">{t('qr.service')}</span>
                <span className="font-semibold">{result.booking.serviceTitle || '—'}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">{t('qr.provider')}</span>
                <span className="font-semibold">{result.booking.providerName || '—'}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">{t('qr.dateTime')}</span>
                <span className="font-semibold">
                  {result.booking.bookingDate} {result.booking.bookingTime ? `· ${result.booking.bookingTime}` : ''}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">{t('qr.amount')}</span>
                <span className="font-bold text-brand-600 dark:text-brand-300">
                  {formatCurrency(result.booking.price)}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">{t('qr.status')}</span>
                <StatusBadge value={result.booking.status} label={result.booking.status} />
              </div>
            </div>
          )}

          {!result.valid && (
            <ul className="mt-4 space-y-1 text-xs text-rose-600 dark:text-rose-400">
              {result.reasons.map((reason) => (
                <li key={reason}>• {reason}</li>
              ))}
            </ul>
          )}

          <div className="mt-5 text-center">
            <Link to="/services" className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">
              {t('nav.browse')}
            </Link>
          </div>
        </Card>
      )}
    </div>
  )
}

export default BookingVerifyPage
