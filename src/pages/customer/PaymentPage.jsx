// PaymentPage (customer) — checkout screen for a booking: booking summary,
// coupon, payment method and a simulated gateway. Prepared so a real
// Razorpay/Stripe integration only needs to replace the gateway step.

import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import Button from '../../components/common/Button'
import CouponInput from '../../components/payments/CouponInput'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../context/AuthContext'
import { useRealtimeDoc } from '../../hooks/useRealtimeDoc'
import { listenWallet, debitWallet } from '../../services/walletService'
import { applyCoupon, validateCoupon } from '../../services/couponService'
import { createPayment, getPaymentByBookingId, linkInvoiceToPayment } from '../../services/paymentService'
import { createInvoice } from '../../services/invoiceService'
import { BOOKING_STATUS, PAYMENT_METHODS, PAYMENT_STATUS, STORAGE_KEYS } from '../../constants'
import { formatCurrency } from '../../utils'
import { cn } from '../../utils'

const METHODS = [
  {
    value: PAYMENT_METHODS.ONLINE,
    label: 'Pay online',
    description: 'Secure card or UPI payment via our payment gateway.',
    icon: CreditCard,
  },
  {
    value: PAYMENT_METHODS.CASH,
    label: 'Cash on Service',
    description: 'Pay the provider in cash once the service is complete.',
    icon: Banknote,
  },
  {
    value: PAYMENT_METHODS.WALLET,
    label: 'Wallet',
    description: 'Pay instantly from your ServiceHub wallet balance.',
    icon: Wallet,
  },
]

const PaymentPage = () => {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const { profile } = useAuth()
  const uid = profile?.id
  const { docData: booking, loading: bookingLoading } = useRealtimeDoc('bookings', bookingId)

  const [method, setMethod] = useState(PAYMENT_METHODS.ONLINE)
  const [couponCode, setCouponCode] = useState('')
  const [coupon, setCoupon] = useState(null)
  const [couponError, setCouponError] = useState('')
  const [applyingCoupon, setApplyingCoupon] = useState(false)
  const [wallet, setWallet] = useState(null)
  const [existingPayment, setExistingPayment] = useState(null)
  const [checkingPayment, setCheckingPayment] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [processing, setProcessing] = useState(false)

  useEffect(() => listenWallet(uid, setWallet), [uid])

  // Auto-apply a coupon that was saved from the promo banner, once.
  useEffect(() => {
    if (coupon) return
    let active = true
    const stored = window.localStorage.getItem(STORAGE_KEYS.PROMO_COUPON)
    if (stored) {
      validateCoupon({ code: stored, subtotal })
        .then((found) => {
          if (active) {
            setCoupon(found)
            setCouponCode(found.code)
          }
        })
        .catch(() => {})
    }
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId, coupon])

  useEffect(() => {
    let active = true
    if (!bookingId) {
      setCheckingPayment(false)
      return undefined
    }
    getPaymentByBookingId(bookingId)
      .then((payment) => {
        if (active) setExistingPayment(payment)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCheckingPayment(false)
      })
    return () => {
      active = false
    }
  }, [bookingId])

  const subtotal = useMemo(() => Number(booking?.price) || 0, [booking])
  const { discount } = useMemo(() => applyCoupon(coupon, subtotal), [coupon, subtotal])
  const finalAmount = Math.max(0, subtotal - discount)

  if (bookingLoading) return <LoadingSpinner label="Loading booking…" />

  if (!booking) {
    return (
      <EmptyState
        icon={Banknote}
        title="Booking not found"
        description="This booking may have been removed."
        action={
          <Link to="/customer/bookings" className="btn-primary">
            Back to my bookings
          </Link>
        }
      />
    )
  }

  if (booking.customerId !== uid) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="Access denied"
        description="You can only pay for your own bookings."
        action={
          <Link to="/customer/bookings" className="btn-primary">
            Back to my bookings
          </Link>
        }
      />
    )
  }

  if (booking.status === BOOKING_STATUS.CANCELLED) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="Booking cancelled"
        description="This booking was cancelled, so no payment is due."
        action={
          <Link to="/customer/bookings" className="btn-primary">
            Back to my bookings
          </Link>
        }
      />
    )
  }

  if (checkingPayment) return <LoadingSpinner label="Checking payment status…" />

  if (existingPayment) {
    return (
      <EmptyState
        icon={CheckCircle2}
        title="Booking already paid"
        description="A payment already exists for this booking. View its details and invoice below."
        action={
          <Link to={`/customer/payments/${existingPayment.id}`} className="btn-primary">
            View payment
          </Link>
        }
      />
    )
  }

  const walletBalance = Number(wallet?.balance) || 0
  const walletShort = method === PAYMENT_METHODS.WALLET && walletBalance < finalAmount
  const canPay = finalAmount > 0 && !walletShort

  const handleApplyCoupon = async (code) => {
    setCouponError('')
    if (!code?.trim()) {
      setCouponError('Please enter a coupon code.')
      return
    }
    setApplyingCoupon(true)
    try {
      const found = await validateCoupon({ code, subtotal })
      setCoupon(found)
      toast.success(`Coupon ${found.code} applied.`)
    } catch (error) {
      setCoupon(null)
      setCouponError(error?.message || 'This coupon is not valid.')
    } finally {
      setApplyingCoupon(false)
    }
  }

  const handlePay = async () => {
    if (!canPay) return
    setSubmitting(true)
    try {
      const isCash = method === PAYMENT_METHODS.CASH
      const paymentStatus = isCash ? PAYMENT_STATUS.PENDING : PAYMENT_STATUS.PAID

      // Online payments simulate the gateway round-trip before settling.
      let transactionId = null
      if (method === PAYMENT_METHODS.ONLINE) {
        setProcessing(true)
        await new Promise((resolve) => setTimeout(resolve, 1500))
        transactionId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`
      }

      if (method === PAYMENT_METHODS.WALLET) {
        if (walletBalance < finalAmount) {
          toast.error('Insufficient wallet balance. Please add funds first.')
          setSubmitting(false)
          return
        }
        await debitWallet(uid, finalAmount, `Payment for "${booking.serviceTitle}"`, booking.id)
      }

      const { id: paymentId } = await createPayment({
        bookingId: booking.id,
        customerId: uid,
        customerName: profile?.name ?? '',
        providerId: booking.providerId,
        providerName: booking.providerName,
        serviceTitle: booking.serviceTitle,
        bookingDate: booking.bookingDate,
        bookingTime: booking.bookingTime,
        amount: subtotal,
        paymentMethod: method,
        paymentStatus,
        transactionId,
        couponCode: coupon?.code ?? null,
        couponId: coupon?.id ?? null,
        discount,
      })

      if (!isCash) {
        const invoice = await createInvoice({
          paymentId,
          bookingId: booking.id,
          customerId: uid,
          customerName: profile?.name ?? '',
          providerId: booking.providerId,
          providerName: booking.providerName,
          serviceTitle: booking.serviceTitle,
          bookingDate: booking.bookingDate,
          amount: subtotal,
          discount,
          finalAmount,
          paymentMethod: method,
          paymentStatus: PAYMENT_STATUS.PAID,
        })
        await linkInvoiceToPayment(paymentId, invoice.invoiceNumber)
        toast.success('Payment successful! Your invoice is ready.')
      } else {
        toast.success('Cash on service selected — the provider will collect payment after the job.')
      }

      navigate(`/customer/payments/${paymentId}`, { replace: true })
    } catch (error) {
      console.error('Payment failed:', error)
      toast.error(error?.message || 'Payment could not be completed.')
    } finally {
      setProcessing(false)
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Link
          to={`/customer/bookings/${booking.id}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" /> Back to booking
        </Link>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">Complete payment</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Choose how you'd like to pay for this service.
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Left: summary + methods */}
        <div className="space-y-6 lg:col-span-3">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Booking summary</CardTitle>
                <CardDescription>What you're paying for.</CardDescription>
              </div>
            </CardHeader>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Service</span>
                <span className="truncate font-semibold text-slate-900 dark:text-white">{booking.serviceTitle}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Provider</span>
                <span className="truncate font-semibold text-slate-900 dark:text-white">{booking.providerName}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Schedule</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {booking.bookingDate} at {booking.bookingTime}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">Service price</span>
                <span className="font-bold text-brand-600 dark:text-brand-300">{formatCurrency(subtotal)}</span>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Payment method</CardTitle>
                <CardDescription>Select how you want to pay.</CardDescription>
              </div>
            </CardHeader>
            <div className="grid gap-3 sm:grid-cols-3">
              {METHODS.map((item) => {
                const Icon = item.icon
                const selected = method === item.value
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setMethod(item.value)}
                    className={cn(
                      'flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition',
                      selected
                        ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-500/30 dark:bg-brand-900/20'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-xl',
                        selected
                          ? 'bg-brand-600 text-white'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300'
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-slate-900 dark:text-white">{item.label}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {item.description}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>

            {method === PAYMENT_METHODS.WALLET && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm dark:bg-slate-800/40">
                <span className="text-slate-500 dark:text-slate-400">Wallet balance</span>
                <span className={cn('font-bold', walletShort ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400')}>
                  {formatCurrency(walletBalance)}
                </span>
              </div>
            )}
          </Card>
        </div>

        {/* Right: coupon + totals + pay */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Apply a coupon</CardTitle>
                <CardDescription>Got a promo code? Enter it below.</CardDescription>
              </div>
            </CardHeader>
            <CouponInput
              code={couponCode}
              onCodeChange={setCouponCode}
              applied={coupon}
              discount={discount}
              error={couponError}
              onApply={handleApplyCoupon}
              onRemove={() => {
                setCoupon(null)
                setCouponError('')
              }}
              disabled={applyingCoupon}
            />
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Amount due</CardTitle>
                <CardDescription>Final price after any discount.</CardDescription>
              </div>
            </CardHeader>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Subtotal</span>
                <span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Discount</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">−{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <span className="font-semibold text-slate-900 dark:text-white">Total</span>
                <span className="text-xl font-bold text-slate-900 dark:text-white">{formatCurrency(finalAmount)}</span>
              </div>
            </div>

            {walletShort && (
              <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700 dark:bg-amber-950/30 dark:text-amber-300">
                Your wallet balance is below the total. Add funds or choose another method.
              </p>
            )}

            <Button
              fullWidth
              className="mt-6"
              size="lg"
              loading={submitting}
              disabled={!canPay || submitting}
              leftIcon={submitting && processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
              onClick={handlePay}
            >
              {submitting && processing ? 'Processing payment…' : 'Pay now'}
            </Button>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-slate-400 dark:text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5" />
              {method === PAYMENT_METHODS.ONLINE
                ? 'Demo gateway — your card will not be charged.'
                : 'Secure checkout with ServiceHub.'}
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default PaymentPage
