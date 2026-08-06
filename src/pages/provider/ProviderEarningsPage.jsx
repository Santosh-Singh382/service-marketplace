// ProviderEarningsPage — earnings dashboard: revenue KPIs, monthly charts,
// received payments (with cash collection) and the wallet ledger.

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  CalendarCheck,
  CircleDollarSign,
  ClipboardList,
  HandCoins,
  Landmark,
  PackageCheck,
  Receipt,
  Wallet,
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import DashboardCard from '../../components/DashboardCard'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import Button from '../../components/common/Button'
import PaymentCard from '../../components/payments/PaymentCard'
import RevenueCard from '../../components/payments/RevenueCard'
import EarningsChart from '../../components/payments/EarningsChart'
import BookingSkeleton from '../../components/BookingSkeleton'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../context/AuthContext'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { listenTransactions, listenWallet } from '../../services/walletService'
import { markPaymentReceived } from '../../services/paymentService'
import {
  BOOKING_STATUS,
  COLLECTIONS,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  WALLET_TRANSACTION_TYPES,
} from '../../constants'
import { formatCurrency, formatDate, formatTime } from '../../utils'

const transactionLabel = (type) => {
  switch (type) {
    case WALLET_TRANSACTION_TYPES.CREDIT:
      return 'Earnings'
    case WALLET_TRANSACTION_TYPES.DEBIT:
      return 'Withdrawal'
    case WALLET_TRANSACTION_TYPES.REFUND:
      return 'Refund'
    default:
      return 'Transaction'
  }
}

/** Build the trailing N months from a list of payments (oldest -> newest). */
const buildMonthlySeries = (payments, months = 6) => {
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
  const toKey = (v) => {
    const d = v?.toDate ? v.toDate() : new Date(v)
    if (Number.isNaN(d.getTime())) return null
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  }
  payments.forEach((p) => {
    const key = toKey(p.createdAt)
    if (!key) return
    const bucket = buckets.find((b) => b.key === key)
    if (bucket) bucket.value += Number(p.finalAmount) || 0
  })
  return buckets
}

const ProviderEarningsPage = () => {
  const { profile } = useAuth()
  const uid = profile?.id
  const [wallet, setWallet] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [ledgerLoading, setLedgerLoading] = useState(true)

  useEffect(() => listenWallet(uid, (data) => {
    setWallet(data)
    setLedgerLoading(false)
  }), [uid])

  useEffect(() => listenTransactions(uid, setTransactions), [uid])

  const { docs: payments, loading: paymentsLoading } = useRealtimeCollection({
    collection: COLLECTIONS.PAYMENTS,
    field: 'providerId',
    value: uid,
  })

  const { docs: completed, loading } = useRealtimeCollection({
    collection: COLLECTIONS.BOOKINGS,
    field: 'providerId',
    value: uid,
  })

  const stats = useMemo(() => {
    const list = Array.isArray(payments) ? payments : []
    const paid = list.filter((p) => p.paymentStatus === PAYMENT_STATUS.PAID)
    const totalRevenue = paid.reduce((sum, p) => sum + (Number(p.finalAmount) || 0), 0)
    const now = new Date()
    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    const keyOf = (p) => {
      const d = p.createdAt?.toDate ? p.createdAt.toDate() : new Date(p.createdAt)
      return Number.isNaN(d.getTime()) ? null : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    }
    const monthlyEarnings = paid
      .filter((p) => keyOf(p) === monthKey)
      .reduce((sum, p) => sum + (Number(p.finalAmount) || 0), 0)
    return {
      totalRevenue,
      monthlyEarnings,
      pendingCount: list.filter((p) => p.paymentStatus === PAYMENT_STATUS.PENDING).length,
      completedCount: paid.length,
      totalOrders: list.length,
      averageOrderValue: paid.length ? totalRevenue / paid.length : 0,
    }
  }, [payments])

  const monthlyRevenue = useMemo(() => {
    const paid = (Array.isArray(payments) ? payments : []).filter(
      (p) => p.paymentStatus === PAYMENT_STATUS.PAID
    )
    return buildMonthlySeries(paid)
  }, [payments])

  const earningsTrend = useMemo(
    () =>
      monthlyRevenue.reduce((acc, bucket) => {
        const running = (acc.length ? acc[acc.length - 1].value : 0) + bucket.value
        acc.push({ label: bucket.label, value: running })
        return acc
      }, []),
    [monthlyRevenue]
  )

  const { lifetimeRevenue, byService } = useMemo(() => {
    const list = (Array.isArray(completed) ? completed : []).filter(
      (b) => b.status === BOOKING_STATUS.COMPLETED
    )
    const lifetime = list.reduce((acc, b) => acc + (Number(b.price) || 0), 0)
    const grouped = new Map()
    list.forEach((b) => {
      const title = b.serviceTitle || 'Other service'
      grouped.set(title, (grouped.get(title) || 0) + (Number(b.price) || 0))
    })
    const byService = [...grouped.entries()]
      .map(([service, amount]) => ({ service, amount }))
      .sort((a, b) => b.amount - a.amount)
    return { lifetimeRevenue: lifetime, byService }
  }, [completed])

  const maxServiceAmount = Math.max(...byService.map((s) => s.amount), 1)

  const cashPending = (payment) =>
    payment.paymentMethod === PAYMENT_METHODS.CASH &&
    payment.paymentStatus === PAYMENT_STATUS.PENDING

  const handleMarkReceived = async (payment) => {
    try {
      await markPaymentReceived(payment.id)
      toast.success('Payment received — invoice generated.')
    } catch (error) {
      toast.error(error?.message || 'Could not mark this payment as received.')
    }
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Earnings</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Your revenue, payments and wallet balance.
          </p>
        </div>
        <Button variant="secondary" size="sm" leftIcon={<Landmark className="h-4 w-4" />}>
          Request payout
        </Button>
      </motion.div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <RevenueCard icon={CircleDollarSign} label="Total revenue" value={formatCurrency(stats.totalRevenue)} accent="emerald" index={0} />
        <RevenueCard icon={CalendarCheck} label="Monthly earnings" value={formatCurrency(stats.monthlyEarnings)} accent="brand" index={1} />
        <RevenueCard icon={ClipboardList} label="Pending payments" value={stats.pendingCount} accent="amber" index={2} />
        <RevenueCard icon={PackageCheck} label="Completed" value={stats.completedCount} accent="sky" index={3} />
        <RevenueCard icon={Receipt} label="Total orders" value={stats.totalOrders} accent="indigo" index={4} />
        <RevenueCard icon={HandCoins} label="Avg order value" value={formatCurrency(stats.averageOrderValue)} accent="violet" index={5} />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <EarningsChart
          variant="bar"
          data={monthlyRevenue}
          title="Monthly revenue"
          description="Settled payments over the last 6 months."
          loading={paymentsLoading}
          accent="#6366f1"
        />
        <EarningsChart
          variant="line"
          data={earningsTrend}
          title="Earnings trend"
          description="Cumulative revenue over the last 6 months."
          loading={paymentsLoading}
          accent="#10b981"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardCard icon={CircleDollarSign} label="Lifetime revenue" value={formatCurrency(lifetimeRevenue)} loading={loading} accent="indigo" index={0} />
        <DashboardCard icon={Wallet} label="Wallet balance" value={formatCurrency(wallet?.balance ?? 0)} loading={ledgerLoading} accent="emerald" index={1} />
        <DashboardCard icon={Banknote} label="Ledger entries" value={transactions.length} loading={ledgerLoading} accent="amber" index={2} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Earnings by service</CardTitle>
              <CardDescription>Where your revenue comes from.</CardDescription>
            </div>
          </CardHeader>
          {loading ? (
            <BookingSkeleton count={3} />
          ) : byService.length > 0 ? (
            <ul className="space-y-3">
              {byService.map((s) => (
                <li key={s.service} className="text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate font-medium">{s.service}</span>
                    <span className="shrink-0 font-semibold">{formatCurrency(s.amount)}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                      style={{ width: `${(s.amount / maxServiceAmount) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={CircleDollarSign}
              title="No earnings yet"
              description="Completed bookings will be credited to your wallet automatically."
            />
          )}
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Transaction ledger</CardTitle>
              <CardDescription>Every credit, debit and refund.</CardDescription>
            </div>
          </CardHeader>
          {ledgerLoading ? (
            <BookingSkeleton count={4} />
          ) : transactions.length > 0 ? (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {transactions.map((tx) => {
                const isCredit = tx.type !== WALLET_TRANSACTION_TYPES.DEBIT
                return (
                  <li key={tx.id} className="flex items-center gap-3 py-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        isCredit
                          ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400'
                          : 'bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400'
                      }`}
                    >
                      {isCredit ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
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
              description="Credits from completed bookings appear here."
            />
          )}
        </Card>
      </div>

      {/* Received payments */}
      <Card className="p-0">
        <CardHeader className="px-6 pt-6">
          <div>
            <CardTitle>Received payments</CardTitle>
            <CardDescription>
              Payments made for your services. Collect cash when the job is done.
            </CardDescription>
          </div>
        </CardHeader>
        {paymentsLoading ? (
          <div className="space-y-3 px-6 pb-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
            ))}
          </div>
        ) : payments.length > 0 ? (
          <ul className="space-y-3 px-6 pb-6">
            {payments.map((payment, index) => (
              <PaymentCard
                key={payment.id}
                payment={payment}
                index={index}
                actions={
                  cashPending(payment) ? (
                    <Button size="sm" leftIcon={<HandCoins className="h-4 w-4" />} onClick={() => handleMarkReceived(payment)}>
                      Mark received
                    </Button>
                  ) : null
                }
              />
            ))}
          </ul>
        ) : (
          <div className="px-6 pb-6">
            <EmptyState
              icon={Receipt}
              title="No payments yet"
              description="Payments for your services will appear here."
            />
          </div>
        )}
      </Card>
    </div>
  )
}

export default ProviderEarningsPage
