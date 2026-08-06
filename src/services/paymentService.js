// Payment service — the full payment lifecycle for the marketplace.
//
// Firestore layout:
//   payments/{id}  -> { bookingId, customerId, providerId, serviceTitle,
//                      amount, paymentMethod, paymentStatus, transactionId,
//                      couponCode, discount, finalAmount, invoiceNumber,
//                      refundStatus, createdAt, updatedAt }
//
// Status transitions:
//   online / wallet: pending -> paid (settled instantly, invoice created)
//   cash           : pending -> paid (provider marks received at job end)
//   any            : paid   -> refunded (after an approved refund)
//
// The gateway itself is abstracted: `createPayment` takes a transaction id,
// which lets a future Razorpay/Stripe integration drop in without changing the
// rest of the flow.

import { addDoc, collection, doc, getDoc, getDocs, query, serverTimestamp, updateDoc, where } from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { COLLECTIONS, PAYMENT_METHODS, PAYMENT_STATUS, REFUND_STATUS } from '../constants'
import { creditWallet } from './walletService'
import { createNotification } from './notificationService'
import { createInvoice } from './invoiceService'
import { incrementCouponUsage } from './couponService'
import { sortByField } from '../utils'

const paymentsRef = collection(db, COLLECTIONS.PAYMENTS)

const mapDoc = (d) => ({ id: d.id, ...d.data() })

const toNumber = (value) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}

// Notifications are best-effort side effects — they must never fail a payment.
const notifySafe = (payload) => createNotification(payload).catch(() => {})

/**
 * Record a new payment for a booking.
 * @param {{
 *   bookingId: string,
 *   customerId: string,
 *   customerName?: string,
 *   providerId: string,
 *   providerName?: string,
 *   serviceTitle?: string,
 *   bookingDate?: string,
 *   bookingTime?: string,
 *   amount: number,
 *   paymentMethod?: string,
 *   paymentStatus?: string,
 *   transactionId?: string,
 *   couponCode?: string,
 *   couponId?: string,
 *   discount?: number,
 * }} data
 * @returns {Promise<{ id: string, finalAmount: number }>}
 */
export const createPayment = async ({
  bookingId,
  customerId,
  customerName = '',
  providerId,
  providerName = '',
  serviceTitle = '',
  bookingDate = null,
  bookingTime = null,
  amount,
  paymentMethod = PAYMENT_METHODS.ONLINE,
  paymentStatus = PAYMENT_STATUS.PENDING,
  transactionId = null,
  couponCode = null,
  couponId = null,
  discount = 0,
}) => {
  if (!bookingId) throw new Error('A booking is required to pay.')
  if (!customerId) throw new Error('A customer is required to pay.')
  if (!providerId) throw new Error('A provider is required to pay.')

  const subtotal = toNumber(amount)
  const discountValue = toNumber(discount)
  const finalAmount = Math.max(0, subtotal - discountValue)
  const now = serverTimestamp()

  const docRef = await addDoc(paymentsRef, {
    bookingId,
    customerId,
    customerName,
    providerId,
    providerName,
    serviceTitle,
    bookingDate,
    bookingTime,
    amount: subtotal,
    discount: discountValue,
    finalAmount,
    paymentMethod,
    method: paymentMethod,
    paymentStatus,
    status: paymentStatus,
    transactionId: transactionId ?? null,
    couponCode: couponCode ?? null,
    couponId: couponId ?? null,
    invoiceNumber: null,
    refundStatus: REFUND_STATUS.NONE,
    refundReason: null,
    refundedAt: null,
    createdAt: now,
    updatedAt: now,
  })

  // Best-effort usage bookkeeping so admins can see how often a code is used.
  if (couponId && paymentStatus === PAYMENT_STATUS.PAID) {
    incrementCouponUsage(couponId).catch(() => {})
  }

  return { id: docRef.id, finalAmount }
}

/** Fetch a single payment by id. Returns `null` when it doesn't exist. */
export const getPaymentById = async (id) => {
  if (!id) return null
  const snapshot = await getDoc(doc(paymentsRef, id))
  return snapshot.exists() ? mapDoc(snapshot) : null
}

/** Fetch the payment attached to a booking, if one exists. */
export const getPaymentByBookingId = async (bookingId) => {
  if (!bookingId) return null
  const q = query(paymentsRef, where('bookingId', '==', bookingId))
  const snapshot = await getDocs(q)
  return snapshot.empty ? null : mapDoc(snapshot.docs[0])
}

/** Update a payment's settlement status (admin + provider reconciliation). */
export const updatePaymentStatus = async (paymentId, paymentStatus) => {
  if (!paymentId) return
  await updateDoc(doc(paymentsRef, paymentId), {
    paymentStatus,
    status: paymentStatus,
    updatedAt: serverTimestamp(),
  })
}

/** Stamp the invoice number on a payment once its invoice has been created. */
export const linkInvoiceToPayment = async (paymentId, invoiceNumber) => {
  if (!paymentId) return
  await updateDoc(doc(paymentsRef, paymentId), {
    invoiceNumber,
    updatedAt: serverTimestamp(),
  })
}

/**
 * Provider marks a cash payment as received after the job completes.
 * Settles the payment and generates the invoice in one step.
 */
export const markPaymentReceived = async (paymentId) => {
  if (!paymentId) throw new Error('Payment id is required.')
  const payment = await getPaymentById(paymentId)
  if (!payment) throw new Error('Payment not found.')
  if (payment.paymentStatus === PAYMENT_STATUS.PAID) {
    throw new Error('This payment has already been received.')
  }
  if (payment.paymentStatus === PAYMENT_STATUS.REFUNDED) {
    throw new Error('Refunded payments cannot be settled.')
  }

  await updatePaymentStatus(paymentId, PAYMENT_STATUS.PAID)

  let invoiceNumber = payment.invoiceNumber
  if (!invoiceNumber) {
    const invoice = await createInvoice({
      paymentId: payment.id,
      bookingId: payment.bookingId,
      customerId: payment.customerId,
      customerName: payment.customerName,
      providerId: payment.providerId,
      providerName: payment.providerName,
      serviceTitle: payment.serviceTitle,
      bookingDate: payment.bookingDate,
      amount: payment.amount,
      discount: payment.discount,
      finalAmount: payment.finalAmount,
      paymentMethod: payment.paymentMethod,
      paymentStatus: PAYMENT_STATUS.PAID,
    })
    invoiceNumber = invoice.invoiceNumber
    await linkInvoiceToPayment(payment.id, invoiceNumber)
  }

  await notifySafe({
    userId: payment.customerId,
    title: 'Payment received',
    message: `Your cash payment for "${payment.serviceTitle || 'your booking'}" has been received. An invoice was generated.`,
    type: 'payment',
    relatedId: payment.bookingId,
  })

  return getPaymentById(paymentId)
}

/** Customer: fetch all of their own payments, newest first. */
export const getPaymentHistory = async (customerId) => {
  if (!customerId) return []
  const q = query(paymentsRef, where('customerId', '==', customerId))
  const snapshot = await getDocs(q)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Provider: fetch all payments received for their services, newest first. */
export const getProviderPayments = async (providerId) => {
  if (!providerId) return []
  const q = query(paymentsRef, where('providerId', '==', providerId))
  const snapshot = await getDocs(q)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Admin: fetch every payment on the platform, newest first. */
export const getPayments = async () => {
  const snapshot = await getDocs(paymentsRef)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Admin: fetch payments with an outstanding refund request. */
export const getRefundRequests = async () => {
  const q = query(paymentsRef, where('refundStatus', '==', REFUND_STATUS.REQUESTED))
  const snapshot = await getDocs(q)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/**
 * Customer: request a refund on a paid payment. Only paid payments with no
 * existing refund request can be refunded.
 */
export const requestRefund = async (paymentId, reason = '') => {
  if (!paymentId) throw new Error('Payment id is required.')
  const payment = await getPaymentById(paymentId)
  if (!payment) throw new Error('Payment not found.')
  if (payment.paymentStatus !== PAYMENT_STATUS.PAID) {
    throw new Error('Only paid payments can be refunded.')
  }
  if (payment.refundStatus !== REFUND_STATUS.NONE) {
    throw new Error('A refund has already been requested for this payment.')
  }
  await updateDoc(doc(paymentsRef, paymentId), {
    refundStatus: REFUND_STATUS.REQUESTED,
    refundReason: reason ?? '',
    updatedAt: serverTimestamp(),
  })
  return getPaymentById(paymentId)
}

/**
 * Admin: approve a refund request. The payment moves to `refunded` and the
 * final amount is credited back to the customer's wallet.
 */
export const approveRefund = async (paymentId) => {
  if (!paymentId) throw new Error('Payment id is required.')
  const payment = await getPaymentById(paymentId)
  if (!payment) throw new Error('Payment not found.')
  if (payment.refundStatus !== REFUND_STATUS.REQUESTED) {
    throw new Error('No pending refund request to approve.')
  }

  await updateDoc(doc(paymentsRef, paymentId), {
    refundStatus: REFUND_STATUS.COMPLETED,
    paymentStatus: PAYMENT_STATUS.REFUNDED,
    status: PAYMENT_STATUS.REFUNDED,
    refundedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  if (payment.customerId && toNumber(payment.finalAmount) > 0) {
    creditWallet(
      payment.customerId,
      toNumber(payment.finalAmount),
      `Refund for "${payment.serviceTitle || 'a booking'}"`,
      payment.bookingId
    ).catch((error) => console.error('Failed to credit refund to wallet:', error))
  }

  await notifySafe({
    userId: payment.customerId,
    title: 'Refund approved',
    message: `Your refund for "${payment.serviceTitle || 'a booking'}" (${toNumber(payment.finalAmount)}) was approved and credited to your wallet.`,
    type: 'payment',
    relatedId: payment.bookingId,
  })

  return getPaymentById(paymentId)
}

/** Admin: reject a refund request. The payment stays settled. */
export const rejectRefund = async (paymentId) => {
  if (!paymentId) throw new Error('Payment id is required.')
  const payment = await getPaymentById(paymentId)
  if (!payment) throw new Error('Payment not found.')
  if (payment.refundStatus !== REFUND_STATUS.REQUESTED) {
    throw new Error('No pending refund request to reject.')
  }
  await updateDoc(doc(paymentsRef, paymentId), {
    refundStatus: REFUND_STATUS.REJECTED,
    updatedAt: serverTimestamp(),
  })
  return getPaymentById(paymentId)
}

/** Build the trailing N months of revenue buckets (oldest -> newest). */
const buildMonthlyBuckets = (payments, months = 6) => {
  const now = new Date()
  const buckets = []
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    buckets.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleDateString(undefined, { month: 'short' }),
      value: 0,
    })
  }
  const toKey = (value) => {
    const d = value?.toDate ? value.toDate() : new Date(value)
    if (Number.isNaN(d.getTime())) return null
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  }
  payments.forEach((p) => {
    const key = toKey(p.createdAt)
    if (!key) return
    const bucket = buckets.find((b) => b.key === key)
    if (bucket) bucket.value += toNumber(p.finalAmount)
  })
  return buckets
}

/**
 * Aggregate a provider's earnings stats for the earnings dashboard.
 * Revenue is counted from settled (paid) payments; refunded payments drop out.
 */
export const getProviderEarnings = async (providerId) => {
  if (!providerId) return null
  const payments = await getProviderPayments(providerId)
  const paid = payments.filter((p) => p.paymentStatus === PAYMENT_STATUS.PAID)
  const totalRevenue = paid.reduce((sum, p) => sum + toNumber(p.finalAmount), 0)

  const now = new Date()
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const createdAtKey = (p) => {
    const d = p.createdAt?.toDate ? p.createdAt.toDate() : new Date(p.createdAt)
    return Number.isNaN(d.getTime()) ? null : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  }

  const monthlyEarnings = paid
    .filter((p) => createdAtKey(p) === monthKey)
    .reduce((sum, p) => sum + toNumber(p.finalAmount), 0)

  const monthlyRevenue = buildMonthlyBuckets(paid, 6)
  const earningsTrend = monthlyRevenue.reduce(
    (acc, bucket) => {
      const running = (acc.length ? acc[acc.length - 1].value : 0) + bucket.value
      acc.push({ label: bucket.label, value: running })
      return acc
    },
    []
  )

  const completedCount = paid.length
  return {
    totalRevenue,
    monthlyEarnings,
    pendingCount: payments.filter((p) => p.paymentStatus === PAYMENT_STATUS.PENDING).length,
    completedCount,
    totalOrders: payments.length,
    averageOrderValue: completedCount ? totalRevenue / completedCount : 0,
    monthlyRevenue,
    earningsTrend,
  }
}

/**
 * Legacy helper — record a payment document with the minimal old shape. Kept
 * for compatibility with earlier booking integrations.
 */
export const recordPayment = async ({
  bookingId,
  userId,
  customerId,
  providerId,
  serviceTitle,
  amount,
  method = 'card',
  status = 'paid',
}) => {
  if (!bookingId || !userId) throw new Error('Booking and user are required.')
  const docRef = await addDoc(paymentsRef, {
    bookingId,
    userId,
    customerId: customerId ?? null,
    providerId: providerId ?? null,
    serviceTitle: serviceTitle ?? '',
    amount: Number(amount) || 0,
    method: method ?? 'card',
    status: status ?? 'paid',
    createdAt: serverTimestamp(),
  })
  return { id: docRef.id }
}
