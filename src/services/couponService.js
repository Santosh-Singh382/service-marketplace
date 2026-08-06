// Coupon service — discount codes created by admins and shown to customers.
// Admin CRUD + a customer-facing lookup that filters out expired/disabled
// codes client-side (no composite indexes).

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { COLLECTIONS, COUPON_TYPES } from '../constants'
import { formatCurrency, sortByField } from '../utils'

const couponsRef = collection(db, COLLECTIONS.COUPONS)

const mapDoc = (d) => ({ id: d.id, ...d.data() })

const expiresValue = (coupon) => {
  const raw = coupon?.expiresAt
  if (!raw) return null
  return raw?.toMillis ? raw.toMillis() : new Date(raw).getTime()
}

export const isCouponActive = (coupon, now = Date.now()) => {
  if (!coupon) return false
  if (coupon.active === false) return false
  const expires = expiresValue(coupon)
  if (expires != null && !Number.isNaN(expires) && expires <= now) return false
  return true
}

/**
 * Create a coupon.
 * @param {{ code, discountType, discountValue, minSpend?, maxUses?, expiresAt?, description?, active? }} data
 */
export const createCoupon = async ({
  code,
  discountType,
  discountValue,
  minSpend = 0,
  maxUses = 0,
  expiresAt = null,
  description = '',
  active = true,
}) => {
  if (!code?.trim()) throw new Error('Coupon code is required.')
  if (!Object.values(COUPON_TYPES).includes(discountType)) {
    throw new Error('A valid discount type is required.')
  }
  const value = Number(discountValue)
  if (!Number.isFinite(value) || value <= 0) throw new Error('Discount value must be positive.')
  if (discountType === COUPON_TYPES.PERCENT && value > 100) {
    throw new Error('Percentage discount cannot exceed 100.')
  }

  const docRef = await addDoc(couponsRef, {
    code: code.trim().toUpperCase(),
    discountType,
    discountValue: value,
    minSpend: Number(minSpend) || 0,
    maxUses: Number(maxUses) || 0,
    usedCount: 0,
    expiresAt: expiresAt ?? null,
    description: description ?? '',
    active: active !== false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return { id: docRef.id }
}

/** Update coupon fields. */
export const updateCoupon = async (id, patch) => {
  if (!id) throw new Error('Coupon id is required.')
  const clean = { ...patch, updatedAt: serverTimestamp() }
  if (clean.code) clean.code = clean.code.toUpperCase()
  await updateDoc(doc(couponsRef, id), clean)
}

/** Delete a coupon. */
export const deleteCoupon = async (id) => {
  if (!id) throw new Error('Coupon id is required.')
  await deleteDoc(doc(couponsRef, id))
}

/** Fetch all coupons, newest first (admin). */
export const getCoupons = async () => {
  const snapshot = await getDocs(couponsRef)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Fetch coupons the marketplace is currently accepting. */
export const getActiveCoupons = async () => {
  const q = query(couponsRef, where('active', '==', true))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(mapDoc).filter((c) => isCouponActive(c))
}

/**
 * Compute the discounted amount for a subtotal.
 * @param {object} coupon
 * @param {number} subtotal
 * @returns {{ discount: number, total: number }}
 */
export const applyCoupon = (coupon, subtotal) => {
  const price = Number(subtotal) || 0
  if (!coupon || price <= 0) return { discount: 0, total: price }
  let discount = 0
  if (coupon.discountType === COUPON_TYPES.PERCENT) {
    discount = (price * (Number(coupon.discountValue) || 0)) / 100
  } else {
    discount = Number(coupon.discountValue) || 0
  }
  discount = Math.min(discount, price)
  return { discount, total: price - discount }
}

/**
 * Validate a coupon code against the live coupon list. Throws with a
 * user-friendly message when the code is unknown, expired, disabled, below
 * the minimum spend or past its usage cap.
 * @param {{ code: string, subtotal?: number }} params
 * @returns {Promise<object>} the active coupon document
 */
export const validateCoupon = async ({ code, subtotal = 0 }) => {
  if (!code?.trim()) throw new Error('Please enter a coupon code.')
  const q = query(couponsRef, where('active', '==', true))
  const snapshot = await getDocs(q)
  const coupon = snapshot.docs.map(mapDoc).find((c) => c.code === code.trim().toUpperCase())
  if (!coupon) throw new Error('This coupon code is not valid.')
  if (!isCouponActive(coupon)) throw new Error('This coupon has expired or been disabled.')
  if (Number(coupon.minSpend) > 0 && Number(coupon.minSpend) > (Number(subtotal) || 0)) {
    throw new Error(`This coupon requires a minimum spend of ${formatCurrency(coupon.minSpend)}.`)
  }
  if (
    Number(coupon.maxUses) > 0 &&
    (Number(coupon.usedCount) || 0) >= Number(coupon.maxUses)
  ) {
    throw new Error('This coupon has reached its usage limit.')
  }
  return coupon
}

/** Record one more usage of a coupon (best-effort bookkeeping). */
export const incrementCouponUsage = async (couponId) => {
  if (!couponId) return
  const ref = doc(couponsRef, couponId)
  const snapshot = await getDoc(ref)
  if (!snapshot.exists()) return
  await updateDoc(ref, {
    usedCount: (Number(snapshot.data().usedCount) || 0) + 1,
    updatedAt: serverTimestamp(),
  })
}
