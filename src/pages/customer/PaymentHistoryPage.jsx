// PaymentHistoryPage (customer) — all of the customer's payments with status,
// invoice and refund information.

import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, CreditCard, ReceiptText, RotateCcw } from 'lucide-react'
import PaymentCard from '../../components/payments/PaymentCard'
import RevenueCard from '../../components/payments/RevenueCard'
import EmptyState from '../../components/EmptyState'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import Button from '../../components/common/Button'
import { useAuth } from '../../context/AuthContext'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { COLLECTIONS, PAYMENT_STATUS } from '../../constants'
import { formatCurrency } from '../../utils'

const PaymentHistoryPage = () => {
  const { profile } = useAuth()
  const uid = profile?.id
  const { docs: payments, loading } = useRealtimeCollection({
    collection: COLLECTIONS.PAYMENTS,
    field: 'customerId',
    value: uid,
  })

  const stats = useMemo(() => {
    const paid = payments.filter((p) => p.paymentStatus === PAYMENT_STATUS.PAID)
    const totalSpent = paid.reduce((sum, p) => sum + (Number(p.finalAmount) || 0), 0)
    const refunded = payments.filter((p) => p.paymentStatus === PAYMENT_STATUS.REFUNDED).length
    const withInvoice = payments.filter((p) => p.invoiceNumber).length
    return { totalSpent, paidCount: paid.length, refunded, withInvoice }
  }, [payments])

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Payment history</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Every payment you've made, with invoices and refunds.
        </p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <RevenueCard
          icon={CreditCard}
          label="Total spent"
          value={formatCurrency(stats.totalSpent)}
          accent="brand"
          index={0}
        />
        <RevenueCard
          icon={ReceiptText}
          label="Payments with invoice"
          value={stats.withInvoice}
          accent="indigo"
          index={1}
        />
        <RevenueCard
          icon={CheckCircle2}
          label="Paid"
          value={stats.paidCount}
          accent="emerald"
          index={2}
        />
        <RevenueCard
          icon={RotateCcw}
          label="Refunded"
          value={stats.refunded}
          accent="rose"
          index={3}
        />
      </div>

      <Card className="p-0">
        <CardHeader className="px-6 pt-6">
          <div>
            <CardTitle>All payments</CardTitle>
            <CardDescription>Tap any payment to view details and your invoice.</CardDescription>
          </div>
        </CardHeader>
        {loading ? (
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
                  <Button as={Link} to={`/customer/payments/${payment.id}`} variant="ghost" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    Details
                  </Button>
                }
              />
            ))}
          </ul>
        ) : (
          <div className="px-6 pb-6">
            <EmptyState
              icon={CreditCard}
              title="No payments yet"
              description="When you pay for a booking, it will show up here."
            />
          </div>
        )}
      </Card>
    </div>
  )
}

export default PaymentHistoryPage
