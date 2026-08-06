// PromoBanner — a dismissible strip on the public/customer layout that
// surfaces an active coupon. Tapping "Use code" saves the code so checkout
// auto-applies it (see PaymentPage). Seasonal coupons are preferred when the
// current calendar season matches their configured season.

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Gift, Sparkles, X } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { getActiveCoupons } from '../services/couponService'
import { PROMO_TYPES, PROMO_TYPES_LABELS, STORAGE_KEYS, seasonForMonth } from '../constants'

const SESSION_KEY = 'sm-promo-banner-dismissed'

const couponTagline = (coupon) => {
  if (coupon.promoType) {
    return PROMO_TYPES_LABELS[coupon.promoType] ?? PROMO_TYPES_LABELS[PROMO_TYPES.LIMITED]
  }
  return PROMO_TYPES_LABELS[PROMO_TYPES.LIMITED]
}

const PromoBanner = () => {
  const [coupon, setCoupon] = useState(null)
  const [dismissed, setDismissed] = useState(() => window.sessionStorage.getItem(SESSION_KEY) === '1')

  useEffect(() => {
    let active = true
    getActiveCoupons()
      .then((coupons) => {
        if (!active || coupons.length === 0) return
        const season = seasonForMonth()
        const seasonal = coupons.find(
          (c) => c.promoType === PROMO_TYPES.SEASONAL && c.season === season
        )
        setCoupon(seasonal ?? coupons[0])
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const useCode = () => {
    if (!coupon) return
    window.localStorage.setItem(STORAGE_KEYS.PROMO_COUPON, coupon.code)
    toast.success(`Coupon ${coupon.code} saved — it will auto-apply at checkout. 🎁`)
    setDismissed(true)
    window.sessionStorage.setItem(SESSION_KEY, '1')
  }

  const dismiss = () => {
    setDismissed(true)
    window.sessionStorage.setItem(SESSION_KEY, '1')
  }

  return (
    <AnimatePresence>
      {coupon && !dismissed && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="relative overflow-hidden bg-gradient-to-r from-brand-600 via-brand-500 to-violet-600 text-white"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2.5 pr-12 text-center sm:px-6">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold">
              <Sparkles className="h-4 w-4" />
              {couponTagline(coupon)}
            </span>
            <span className="text-sm text-brand-50">
              Get{' '}
              <b>
                {coupon.discountType === 'percent'
                  ? `${coupon.discountValue}% off`
                  : `${coupon.discountValue} off`}
              </b>{' '}
              your next service.
            </span>
            <button
              type="button"
              onClick={useCode}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold backdrop-blur transition hover:bg-white/30"
            >
              <Gift className="h-3.5 w-3.5" /> Use code {coupon.code}
            </button>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss offer"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-white/80 transition hover:bg-white/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default PromoBanner
