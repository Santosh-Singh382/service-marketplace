// CustomerWalletPage — balance, transaction history and available coupons.
// Balance streams in realtime from `wallets/{uid}`; "Add funds" runs a
// simulated top-up that credits the wallet ledger.

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Copy,
  Gift,
  Plus,
  Tag,
  Wallet,
  X,
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import Button from '../../components/common/Button'
import WalletCard from '../../components/payments/WalletCard'
import BookingSkeleton from '../../components/BookingSkeleton'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../context/AuthContext'
import { listenTransactions, listenWallet, topUpWallet } from '../../services/walletService'
import { getActiveCoupons, isCouponActive } from '../../services/couponService'
import { WALLET_TRANSACTION_TYPES } from '../../constants'
import { formatCurrency, formatDate, formatTime } from '../../utils'

const TRANSACTION_ICONS = {
  [WALLET_TRANSACTION_TYPES.CREDIT]: { icon: ArrowDownLeft, tone: 'text-emerald-500 bg-emerald-100 dark:bg-emerald-900/40' },
  [WALLET_TRANSACTION_TYPES.DEBIT]: { icon: ArrowUpRight, tone: 'text-rose-500 bg-rose-100 dark:bg-rose-900/40' },
  [WALLET_TRANSACTION_TYPES.REFUND]: { icon: ArrowDownLeft, tone: 'text-sky-500 bg-sky-100 dark:bg-sky-900/40' },
}

const transactionLabel = (type) => {
  switch (type) {
    case WALLET_TRANSACTION_TYPES.CREDIT:
      return 'Credit'
    case WALLET_TRANSACTION_TYPES.DEBIT:
      return 'Payment'
    case WALLET_TRANSACTION_TYPES.REFUND:
      return 'Refund'
    default:
      return 'Transaction'
  }
}

const CustomerWalletPage = () => {
  const { profile } = useAuth()
  const uid = profile?.id
  const [wallet, setWallet] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [coupons, setCoupons] = useState([])
  const [couponsLoading, setCouponsLoading] = useState(true)

  const [addFundsOpen, setAddFundsOpen] = useState(false)
  const [amount, setAmount] = useState('')
  const [adding, setAdding] = useState(false)

  useEffect(() => listenWallet(uid, (data) => {
    setWallet(data)
    setLoading(false)
  }), [uid])

  useEffect(() => listenTransactions(uid, setTransactions), [uid])

  useEffect(() => {
    let active = true
    setCouponsLoading(true)
    getActiveCoupons()
      .then((list) => {
        if (active) setCoupons(list.filter((c) => isCouponActive(c)))
      })
      .catch(() => {
        if (active) setCoupons([])
      })
      .finally(() => {
        if (active) setCouponsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code)
      toast.success(`Coupon "${code}" copied.`)
    } catch {
      toast.error('Could not copy the coupon code.')
    }
  }

  const handleAddFunds = async () => {
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) {
      toast.error('Please enter a positive amount.')
      return
    }
    setAdding(true)
    try {
      await topUpWallet(uid, value, `Added ${formatCurrency(value)} to wallet`)
      toast.success(`Added ${formatCurrency(value)} to your wallet.`)
      setAddFundsOpen(false)
      setAmount('')
    } catch (error) {
      toast.error(error?.message || 'Could not add funds.')
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My wallet</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Track your balance, transaction history and available coupons.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
      >
        <WalletCard
          balance={wallet?.balance ?? 0}
          currency={wallet?.currency ?? 'USD'}
          updatedAt={wallet?.updatedAt}
          loading={loading}
          accent="indigo"
          actions={
            <Button
              className="!bg-white !text-indigo-700 hover:!bg-slate-100"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setAddFundsOpen(true)}
            >
              Add funds
            </Button>
          }
        />
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Recent transactions</CardTitle>
              <CardDescription>Money moving in and out of your wallet.</CardDescription>
            </div>
          </CardHeader>
          {loading ? (
            <BookingSkeleton count={4} />
          ) : transactions.length > 0 ? (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {transactions.map((tx) => {
                const meta = TRANSACTION_ICONS[tx.type] ?? {
                  icon: Banknote,
                  tone: 'text-slate-500 bg-slate-100 dark:bg-slate-800',
                }
                const MetaIcon = meta.icon
                const isCredit = tx.type === WALLET_TRANSACTION_TYPES.CREDIT || tx.type === WALLET_TRANSACTION_TYPES.REFUND
                return (
                  <li key={tx.id} className="flex items-center gap-4 px-1 py-3.5">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${meta.tone}`}>
                      <MetaIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{tx.description || transactionLabel(tx.type)}</p>
                      <p className="text-xs text-slate-500">
                        {transactionLabel(tx.type)} · {formatDate(tx.createdAt)} at {formatTime(tx.createdAt)}
                      </p>
                    </div>
                    <p className={`text-sm font-semibold ${isCredit ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                      {isCredit ? '+' : '−'}{formatCurrency(tx.amount)}
                    </p>
                  </li>
                )
              })}
            </ul>
          ) : (
            <EmptyState
              icon={Wallet}
              title="No transactions yet"
              description="Payments and refunds will appear here."
            />
          )}
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Coupons</CardTitle>
              <CardDescription>Discount codes you can use on your next booking.</CardDescription>
            </div>
          </CardHeader>
          {couponsLoading ? (
            <div className="space-y-3">
              {[0, 1].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : coupons.length > 0 ? (
            <ul className="space-y-3">
              {coupons.map((coupon) => (
                <li
                  key={coupon.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/60 p-3 dark:border-indigo-800 dark:bg-indigo-950/30"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-mono text-sm font-bold text-indigo-700 dark:text-indigo-300">
                      <Tag className="h-3.5 w-3.5 shrink-0" /> {coupon.code}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {coupon.discountType === 'percent'
                        ? `${coupon.discountValue}% off`
                        : `${formatCurrency(coupon.discountValue)} off`}
                      {coupon.expiresAt ? ` · expires ${formatDate(coupon.expiresAt)}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyCode(coupon.code)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-indigo-200 px-2 py-1 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-100 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-900/40"
                  >
                    <Copy className="h-3 w-3" /> Copy
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={Gift}
              title="No coupons right now"
              description="New discounts will show up here when available."
            />
          )}
        </Card>
      </div>

      {/* Add funds modal */}
      <AnimatePresence>
        {addFundsOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAddFundsOpen(false)}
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
              onClick={() => setAddFundsOpen(false)}
            >
              <div className="mx-auto my-4 w-full max-w-sm sm:my-8" onClick={(e) => e.stopPropagation()}>
                <Card className="p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add funds</h3>
                      <p className="text-sm text-slate-500">Top up your wallet balance.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAddFundsOpen(false)}
                      className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label="Close"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-5">
                    <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Amount</label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">$</span>
                      <input
                        type="number"
                        min="1"
                        className="input-field pl-8"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="50"
                        autoFocus
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                      This is a simulated top-up — no real payment is processed.
                    </p>
                  </div>

                  <div className="mt-6 flex justify-end gap-3">
                    <Button variant="ghost" onClick={() => setAddFundsOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddFunds} loading={adding}>
                      Add funds
                    </Button>
                  </div>
                </Card>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export default CustomerWalletPage
