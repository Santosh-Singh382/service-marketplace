// QRCodeCard — renders a scannable QR for a booking, with a verification
// dialog that decodes the payload and checks it against the live booking.

import { useRef, useState } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { AnimatePresence, motion } from 'framer-motion'
import { Download, QrCode, ShieldCheck, X } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import Card from './common/Card'
import Button from './common/Button'
import StatusBadge from './admin/StatusBadge'
import { encodeBooking, parseBookingPayload, verifyBooking } from '../services/qrService'
import { formatCurrency } from '../utils'

const QRCodeCard = ({ booking = {}, title }) => {
  const { t } = useTranslation()
  const canvasRef = useRef(null)
  const [verifyOpen, setVerifyOpen] = useState(false)
  const payload = encodeBooking(booking)
  const cardTitle = title || t('qr.title')

  const downloadPng = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `booking-${booking.id ?? 'qr'}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
    toast.success(t('qr.downloaded'))
  }

  const { valid, reasons } = verifyBooking(booking, parseBookingPayload(payload))

  return (
    <>
      <Card className="flex flex-col items-center gap-4 text-center">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <QrCode className="h-4 w-4 text-brand-600 dark:text-brand-300" />
          {cardTitle}
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-white">
          <QRCodeCanvas
            ref={canvasRef}
            value={payload}
            size={168}
            level="M"
            fgColor="#0f172a"
            bgColor="#ffffff"
          />
        </div>
        <p className="max-w-xs text-xs text-slate-500 dark:text-slate-400">
          {t('qr.subtitle')}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="secondary" size="sm" onClick={downloadPng} leftIcon={<Download className="h-3.5 w-3.5" />}>
            {t('common.download')}
          </Button>
          <Button size="sm" onClick={() => setVerifyOpen(true)} leftIcon={<ShieldCheck className="h-3.5 w-3.5" />}>
            {t('qr.verify')}
          </Button>
        </div>
      </Card>

      <AnimatePresence>
        {verifyOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setVerifyOpen(false)}
              className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6"
              role="dialog"
              aria-modal="true"
            >
              <div className="mx-auto my-4 w-full max-w-md sm:my-8">
                <Card className="p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                          valid ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300' : 'bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300'
                        }`}
                      >
                        <ShieldCheck className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                          {valid ? t('qr.valid') : t('qr.invalid')}
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {valid ? t('qr.validDesc') : t('qr.invalidDesc')}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setVerifyOpen(false)}
                      className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label="Close"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-900">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400">{t('qr.service')}</span>
                      <span className="text-right font-semibold">{booking.serviceTitle || '—'}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400">{t('qr.provider')}</span>
                      <span className="text-right font-semibold">{booking.providerName || '—'}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400">{t('qr.dateTime')}</span>
                      <span className="text-right font-semibold">
                        {booking.bookingDate} {booking.bookingTime ? `· ${booking.bookingTime}` : ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400">{t('qr.amount')}</span>
                      <span className="text-right font-bold text-brand-600 dark:text-brand-300">
                        {formatCurrency(booking.price)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400">{t('qr.status')}</span>
                      <StatusBadge value={booking.status} label={booking.status} />
                    </div>
                  </div>

                  {!valid && (
                    <ul className="mt-4 space-y-1 text-xs text-rose-600 dark:text-rose-400">
                      {reasons.map((reason) => (
                        <li key={reason}>• {reason}</li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-6 flex justify-end">
                    <Button variant="ghost" onClick={() => setVerifyOpen(false)}>
                      {t('common.close')}
                    </Button>
                  </div>
                </Card>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

export default QRCodeCard
