// Referral service — the `referrals` + `referralClaims` collections.
//
// Layout:
//   referrals/{userId}          -> { userId, code, totalReferrals, rewardTotal, createdAt }
//   referralClaims/{claimId}    -> { code, referrerId, friendId, createdAt }
//
// Claiming a code credits both the referrer and the friend via the wallet
// ledger. A friend can only claim once.

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { COLLECTIONS, REFERRAL_REWARDS } from '../constants'
import { creditWallet } from './walletService'
import { createNotification } from './notificationService'

const referralsRef = collection(db, COLLECTIONS.REFERRALS)
const claimsRef = collection(db, COLLECTIONS.REFERRAL_CLAIMS)

const mapDoc = (d) => ({ id: d.id, ...d.data() })

const notifySafe = (payload) => createNotification(payload).catch(() => {})

/** Derive a stable, human-friendly referral code from a uid. */
const deriveCode = (uid = '') => {
  let hash = 0
  for (let i = 0; i < uid.length; i += 1) {
    hash = (hash * 31 + uid.charCodeAt(i)) | 0
  }
  const base = Math.abs(hash).toString(36).toUpperCase().slice(0, 6)
  return `REF-${base.padEnd(6, 'X')}`
}

/** Read a user's referral document (or null). */
export const getReferral = async (uid) => {
  if (!uid) return null
  const snapshot = await getDoc(doc(referralsRef, uid))
  return snapshot.exists() ? { id: uid, ...snapshot.data() } : null
}

/** Create (or return) a referral document with a unique code. */
export const getOrCreateReferralCode = async (uid) => {
  if (!uid) throw new Error('A user is required.')
  const existing = await getReferral(uid)
  if (existing?.code) return existing

  const code = deriveCode(uid)
  await setDoc(doc(referralsRef, uid), {
    userId: uid,
    code,
    totalReferrals: 0,
    rewardTotal: 0,
    createdAt: serverTimestamp(),
  })
  return { id: uid, userId: uid, code, totalReferrals: 0, rewardTotal: 0 }
}

/** Fetch a referrer by their referral code. */
export const getReferrerByCode = async (code) => {
  if (!code?.trim()) return null
  const q = query(referralsRef, where('code', '==', code.trim().toUpperCase()))
  const snapshot = await getDocs(q)
  return snapshot.empty ? null : mapDoc(snapshot.docs[0])
}

/** Whether a friend has already claimed any referral code. */
export const hasClaimedCode = async (friendId) => {
  if (!friendId) return true
  const q = query(claimsRef, where('friendId', '==', friendId))
  const snapshot = await getDocs(q)
  return !snapshot.empty
}

/**
 * Claim a referral code. Rewards both parties and records the claim.
 * @param {{ code: string, friendId: string }} params
 * @returns {Promise<{ referrer: object, reward: number, friendReward: number }>}
 */
export const claimReferral = async ({ code, friendId }) => {
  if (!code?.trim()) throw new Error('Please enter a referral code.')
  if (!friendId) throw new Error('A user is required to claim a referral.')

  const referrer = await getReferrerByCode(code)
  if (!referrer) throw new Error('This referral code is not valid.')
  if (referrer.userId === friendId) throw new Error('You cannot use your own referral code.')

  const claimed = await hasClaimedCode(friendId)
  if (claimed) throw new Error('You have already used a referral code.')

  const claimRef = await addDoc(claimsRef, {
    code: referrer.code,
    referrerId: referrer.userId,
    friendId,
    createdAt: serverTimestamp(),
  })

  await creditWallet(referrer.userId, REFERRAL_REWARDS.REFERRER, 'Referral reward', claimRef.id).catch(
    () => {}
  )
  await creditWallet(friendId, REFERRAL_REWARDS.FRIEND, 'Welcome referral bonus', claimRef.id).catch(
    () => {}
  )

  await updateDoc(doc(referralsRef, referrer.userId), {
    totalReferrals: (Number(referrer.totalReferrals) || 0) + 1,
    rewardTotal: (Number(referrer.rewardTotal) || 0) + REFERRAL_REWARDS.REFERRER,
  })

  await notifySafe({
    userId: referrer.userId,
    title: 'New referral! 🎉',
    message: `Someone signed up using your code. You earned $${REFERRAL_REWARDS.REFERRER} in wallet credit.`,
    type: 'system',
    relatedId: claimRef.id,
  })

  return {
    referrer,
    reward: REFERRAL_REWARDS.REFERRER,
    friendReward: REFERRAL_REWARDS.FRIEND,
  }
}

/** Aggregated stats for a user's referral program. */
export const getReferralStats = async (uid) => {
  const referral = await getOrCreateReferralCode(uid)
  return {
    code: referral.code,
    totalReferrals: Number(referral.totalReferrals) || 0,
    rewardTotal: Number(referral.rewardTotal) || 0,
  }
}
