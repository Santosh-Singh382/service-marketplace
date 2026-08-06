// Wallet service — per-user wallet ledger.
//
// Firestore layout:
//   wallets/{userId}                -> { balance, currency, updatedAt }
//   wallets/{userId}/transactions   -> { type, amount, description, relatedId, createdAt }
//
// Balance updates run inside a Firestore transaction so credits/debits never
// race each other. Providers are credited when a booking completes.

import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'
import { db } from '../firebase/firebase.config'
import { COLLECTIONS, WALLET_TRANSACTION_TYPES } from '../constants'
import { sortByField } from '../utils'

const walletsRef = collection(db, COLLECTIONS.WALLETS)

const mapDoc = (d) => ({ id: d.id, ...d.data() })

const transactionsRef = (uid) => collection(db, COLLECTIONS.WALLETS, uid, 'transactions')

/** Read a wallet, creating a zeroed one on first access. */
export const getOrCreateWallet = async (uid) => {
  if (!uid) return null
  const ref = doc(walletsRef, uid)
  const snapshot = await getDoc(ref)
  if (snapshot.exists()) return { id: uid, ...snapshot.data() }
  await setDoc(ref, {
    balance: 0,
    currency: 'USD',
    updatedAt: serverTimestamp(),
  })
  return { id: uid, balance: 0, currency: 'USD' }
}

/** Realtime subscription to a user's wallet. */
export const listenWallet = (uid, callback) => {
  if (!uid) {
    callback(null)
    return () => {}
  }
  const ref = doc(walletsRef, uid)
  return onSnapshot(
    ref,
    (snapshot) => callback(snapshot.exists() ? { id: uid, ...snapshot.data() } : null),
    (error) => {
      console.error('listenWallet failed:', error)
      callback(null)
    }
  )
}

/**
 * Add a wallet transaction and update the balance atomically.
 * @param {string} uid
 * @param {{ type: string, amount: number, description?: string, relatedId?: string }} data
 */
export const addTransaction = async (uid, { type, amount, description = '', relatedId = null }) => {
  if (!uid) throw new Error('A user is required.')
  if (!Object.values(WALLET_TRANSACTION_TYPES).includes(type)) {
    throw new Error('A valid transaction type is required.')
  }
  const value = Number(amount)
  if (!Number.isFinite(value) || value <= 0) throw new Error('Amount must be a positive number.')

  const walletRef = doc(walletsRef, uid)
  const txRef = doc(transactionsRef(uid))

  await runTransaction(db, async (transaction) => {
    const walletSnap = await transaction.get(walletRef)
    const current = walletSnap.exists() ? Number(walletSnap.data().balance) || 0 : 0
    const next =
      type === WALLET_TRANSACTION_TYPES.DEBIT ? current - value : current + value
    transaction.set(
      walletRef,
      { balance: next, currency: 'USD', updatedAt: serverTimestamp() },
      { merge: true }
    )
    transaction.set(txRef, {
      type,
      amount: value,
      description: description ?? '',
      relatedId: relatedId ?? null,
      createdAt: serverTimestamp(),
    })
  })

  return { id: txRef.id }
}

/** Credit a user's wallet (used when bookings complete / refunds). */
export const creditWallet = (uid, amount, description, relatedId) =>
  addTransaction(uid, {
    type: WALLET_TRANSACTION_TYPES.CREDIT,
    amount,
    description,
    relatedId,
  })

/** Debit a user's wallet (used for top-up payments). */
export const debitWallet = (uid, amount, description, relatedId) =>
  addTransaction(uid, {
    type: WALLET_TRANSACTION_TYPES.DEBIT,
    amount,
    description,
    relatedId,
  })

/** Add money to a user's wallet (simulated top-up from the wallet page). */
export const topUpWallet = (uid, amount, description = 'Wallet top-up', relatedId = null) =>
  addTransaction(uid, {
    type: WALLET_TRANSACTION_TYPES.CREDIT,
    amount,
    description,
    relatedId,
  })

/** One-shot fetch of a user's transactions, newest first. */
export const getTransactions = async (uid) => {
  if (!uid) return []
  const snapshot = await getDocs(transactionsRef(uid))
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Realtime subscription to a user's transactions. */
export const listenTransactions = (uid, callback) => {
  if (!uid) {
    callback([])
    return () => {}
  }
  return onSnapshot(
    transactionsRef(uid),
    (snapshot) => callback(sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')),
    (error) => {
      console.error('listenTransactions failed:', error)
      callback([])
    }
  )
}

/** Admin: fetch every wallet on the platform. */
export const getAllWallets = async () => {
  const snapshot = await getDocs(walletsRef)
  return snapshot.docs.map(mapDoc)
}

/** Admin: fetch every transaction across all wallets. */
export const getAllTransactions = async () => {
  const wallets = await getAllWallets()
  const lists = await Promise.all(
    wallets.map(async (wallet) => {
      const snapshot = await getDocs(transactionsRef(wallet.id))
      return snapshot.docs.map((d) => ({ ...mapDoc(d), walletId: wallet.id }))
    })
  )
  return sortByField(lists.flat(), 'createdAt', 'desc')
}
