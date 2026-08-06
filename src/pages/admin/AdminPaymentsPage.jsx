// AdminPaymentsPage — full payment management: revenue analytics, transaction
// table with search/filters and the refund-request review queue.

import { useMemo, useState } from 'react'
import { Banknote, CheckCircle2, Clock3, CreditCard, Receipt, RotateCcw } from 'lucide-react'
import { toast } from 'react-hot-toast'
import PageHeader from '../../components/admin/PageHeader'
import SearchBar from '../../components/SearchBar'
import FilterDropdown from '../../components/admin/FilterDropdown'
import DataTable from '../../components/admin/DataTable'
import StatusBadge from '../../components/admin/StatusBadge'
import KpiCard from '../../components/admin/KpiCard'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import Button from '../../components/common/Button'
import EarningsChart from '../../components/payments/EarningsChart'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import {
  approveRefund,
  rejectRefund,
  updatePaymentStatus,
} from '../../services/paymentService'
import {
  COLLECTIONS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  PAYMENT_STATUS_LABELS,
  REFUND_STATUS,
  REFUND_STATUS_LABELS,
} from '../../constants'
import { formatCurrency, formatDate } from '../../utils'

const STATUS_TONES = {
  [PAYMENT_STATUS.PAID]: 'emerald',
  [PAYMENT_STATUS.PENDING]: 'amber',
  [PAYMENT_STATUS.FAILED]: 'rose',
  [PAYMENT_STATUS.REFUNDED]: 'sky',
}

const REFUND_TONES = {
  [REFUND_STATUS.REQUESTED]: 'amber',
  [REFUND_STATUS.APPROVED]: 'sky',
  [REFUND_STATUS.REJECTED]: 'rose',
  [REFUND_STATUS.COMPLETED]: 'emerald',
}

const statusOptions = [
  { value: 'all', label: 'All statuses' },
  ...Object.values(PAYMENT_STATUS).map((status) => ({
    value: status,
    label: PAYMENT_STATUS_LABELS[status],
  })),
]

const methodOptions = [
  { value: 'all', label: 'All methods' },
  ...Object.values(PAYMENT_METHODS).map((method) => ({
    value: method,
    label: PAYMENT_METHOD_LABELS[method],
  })),
]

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

const AdminPaymentsPage = () => {
  const { docs: payments, loading, error } = useRealtimeCollection({ collection: COLLECTIONS.PAYMENTS })

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [methodFilter, setMethodFilter] = useState('all')

  const stats = useMemo(() => {
    const paid = payments.filter((p) => p.paymentStatus === PAYMENT_STATUS.PAID)
    const revenue = paid.reduce((sum, p) => sum + (Number(p.finalAmount) || 0), 0)
    return {
      revenue,
      paidCount: paid.length,
      pendingCount: payments.filter((p) => p.paymentStatus === PAYMENT_STATUS.PENDING).length,
      refundRequests: payments.filter((p) => p.refundStatus === REFUND_STATUS.REQUESTED).length,
      totalOrders: payments.length,
      averageOrderValue: paid.length ? revenue / paid.length : 0,
    }
  }, [payments])

  const monthlyRevenue = useMemo(
    () => buildMonthlySeries(payments.filter((p) => p.paymentStatus === PAYMENT_STATUS.PAID)),
    [payments]
  )

  const refundRequests = useMemo(
    () => payments.filter((p) => p.refundStatus === REFUND_STATUS.REQUESTED),
    [payments]
  )

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return payments.filter((p) => {
      const statusOk = statusFilter === 'all' || p.paymentStatus === statusFilter
      const methodOk = methodFilter === 'all' || p.paymentMethod === methodFilter
      const searchOk =
        !term ||
        p.serviceTitle?.toLowerCase().includes(term) ||
        p.customerName?.toLowerCase().includes(term) ||
        p.providerName?.toLowerCase().includes(term) ||
        p.bookingId?.toLowerCase().includes(term) ||
        p.invoiceNumber?.toLowerCase().includes(term) ||
        p.transactionId?.toLowerCase().includes(term)
      return statusOk && methodOk && searchOk
    })
  }, [payments, search, statusFilter, methodFilter])

  const changeStatus = async (payment, status) => {
    try {
      await updatePaymentStatus(payment.id, status)
      toast.success(`Payment marked ${PAYMENT_STATUS_LABELS[status].toLowerCase()}.`)
    } catch {
      toast.error('Could not update the payment.')
    }
  }

  const handleApproveRefund = async (payment) => {
    try {
      await approveRefund(payment.id)
      toast.success('Refund approved and credited to the customer wallet.')
    } catch (error) {
      toast.error(error?.message || 'Could not approve the refund.')
    }
  }

  const handleRejectRefund = async (payment) => {
    try {
      await rejectRefund(payment.id)
      toast.success('Refund request rejected.')
    } catch (error) {
      toast.error(error?.message || 'Could not reject the refund.')
    }
  }

  const columns = [
    {
      key: 'service',
      header: 'Service',
      render: (p) => (
        <div>
          <p className="max-w-[200px] truncate font-medium">{p.serviceTitle || 'Untitled payment'}</p>
          <p className="font-mono text-xs text-slate-500">
            {p.invoiceNumber || `#${(p.bookingId ?? p.id).slice(0, 12)}`}
          </p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (p) => <span className="max-w-[140px] truncate text-slate-600 dark:text-slate-300">{p.customerName || '—'}</span>,
    },
    { key: 'amount', header: 'Amount', render: (p) => <span className="font-semibold">{formatCurrency(p.finalAmount ?? p.amount)}</span> },
    {
      key: 'method',
      header: 'Method',
      render: (p) => (
        <span className="capitalize text-slate-600 dark:text-slate-300">
          {PAYMENT_METHOD_LABELS[p.paymentMethod] ?? p.paymentMethod ?? '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => (
        <StatusBadge value={p.paymentStatus} label={PAYMENT_STATUS_LABELS[p.paymentStatus]} tone={STATUS_TONES[p.paymentStatus]} />
      ),
    },
    {
      key: 'refund',
      header: 'Refund',
      render: (p) =>
        p.refundStatus && p.refundStatus !== REFUND_STATUS.NONE ? (
          <StatusBadge value={p.refundStatus} label={REFUND_STATUS_LABELS[p.refundStatus]} tone={REFUND_TONES[p.refundStatus]} />
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    { key: 'created', header: 'Received', render: (p) => formatDate(p.createdAt) },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Payments"
        title="Payment management"
        subtitle="Reconcile every payment, review refunds and track platform revenue."
      />

      {/* Revenue analytics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <KpiCard icon={Banknote} label="Total revenue" value={stats.revenue} format={(v) => formatCurrency(v)} accent="emerald" index={0} loading={loading} />
        <KpiCard icon={CheckCircle2} label="Paid payments" value={stats.paidCount} accent="sky" index={1} loading={loading} />
        <KpiCard icon={Clock3} label="Pending payments" value={stats.pendingCount} accent="amber" index={2} loading={loading} />
        <KpiCard icon={Receipt} label="Total orders" value={stats.totalOrders} accent="indigo" index={3} loading={loading} />
        <KpiCard icon={CreditCard} label="Avg order value" value={stats.averageOrderValue} format={(v) => formatCurrency(v)} accent="violet" index={4} loading={loading} />
      </div>

      <EarningsChart
        variant="bar"
        data={monthlyRevenue}
        title="Monthly revenue"
        description="Settled payments over the last 6 months."
        loading={loading}
        accent="#6366f1"
      />

      {/* Refund requests */}
      {refundRequests.length > 0 && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Refund requests</CardTitle>
              <CardDescription>{refundRequests.length} request(s) waiting for your review.</CardDescription>
            </div>
          </CardHeader>
          <ul className="space-y-3">
            {refundRequests.map((payment) => (
              <li
                key={payment.id}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{payment.serviceTitle || 'Payment'}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {payment.customerName || 'Customer'} · {formatCurrency(payment.finalAmount ?? payment.amount)} ·{' '}
                    {formatDate(payment.createdAt)}
                  </p>
                  {payment.refundReason && (
                    <p className="mt-1.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600 dark:bg-slate-800/40 dark:text-slate-300">
                      “{payment.refundReason}”
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button size="sm" leftIcon={<RotateCcw className="h-4 w-4" />} onClick={() => handleApproveRefund(payment)}>
                    Approve
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => handleRejectRefund(payment)}>
                    Reject
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Transactions */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search service, customer, invoice…"
          className="lg:max-w-sm"
        />
        <div className="flex flex-col gap-3 sm:flex-row">
          <FilterDropdown
            label="Status"
            options={statusOptions}
            value={statusFilter}
            onChange={setStatusFilter}
            className="w-full sm:w-44"
          />
          <FilterDropdown
            label="Method"
            options={methodOptions}
            value={methodFilter}
            onChange={setMethodFilter}
            className="w-full sm:w-44"
          />
        </div>
      </div>

      <Card className="p-0">
        <DataTable
          columns={columns}
          data={filtered}
          loading={loading}
          error={error}
          emptyTitle="No payments recorded"
          emptyDescription="Payments will appear here once customers pay for their bookings."
          emptyIcon={CreditCard}
          actions={(p) => {
            if (p.paymentStatus === PAYMENT_STATUS.PAID) {
              return (
                <button
                  type="button"
                  onClick={() => changeStatus(p, PAYMENT_STATUS.REFUNDED)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Mark refunded
                </button>
              )
            }
            if (p.paymentStatus === PAYMENT_STATUS.PENDING) {
              return (
                <button
                  type="button"
                  onClick={() => changeStatus(p, PAYMENT_STATUS.PAID)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/40"
                >
                  Mark paid
                </button>
              )
            }
            return null
          }}
        />
      </Card>
    </div>
  )
}

export default AdminPaymentsPage
