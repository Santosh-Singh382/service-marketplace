// PaymentDetailsPage (customer) — single payment view: settlement details,
// the generated invoice (preview + PDF download) and refund management.

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Calendar,
  Download,
  FileText,
  ReceiptText,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import Button from '../../components/common/Button'
import StatusBadge from '../../components/admin/StatusBadge'
import InvoicePreview from '../../components/payments/InvoicePreview'
import InvoiceCard from '../../components/payments/InvoiceCard'
import RefundDialog from '../../components/payments/RefundDialog'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import { useAuth } from '../../context/AuthContext'
import { useRealtimeDoc } from '../../hooks/useRealtimeDoc'
import { requestRefund } from '../../services/paymentService'
import { getInvoiceByPaymentId, downloadInvoicePdf } from '../../services/invoiceService'
import {
  PAYMENT_METHOD_LABELS,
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
  [REFUND_STATUS.NONE]: 'slate',
  [REFUND_STATUS.REQUESTED]: 'amber',
  [REFUND_STATUS.APPROVED]: 'sky',
  [REFUND_STATUS.REJECTED]: 'rose',
  [REFUND_STATUS.COMPLETED]: 'emerald',
}

const Row = ({ label, value }) => (
  <div className="flex items-center justify-between gap-3 text-sm">
    <span className="text-slate-500 dark:text-slate-400">{label}</span>
    <span className="font-semibold text-slate-900 dark:text-white">{value}</span>
  </div>
)

const PaymentDetailsPage = () => {
  const { id } = useParams()
  const { profile } = useAuth()
  const uid = profile?.id
  const { docData: payment, loading } = useRealtimeDoc('payments', id)

  const [invoice, setInvoice] = useState(null)
  const [invoiceLoading, setInvoiceLoading] = useState(false)
  const [refundOpen, setRefundOpen] = useState(false)
  const [refunding, setRefunding] = useState(false)

  useEffect(() => {
    let active = true
    if (!payment?.id) {
      setInvoice(null)
      return undefined
    }
    setInvoiceLoading(true)
    getInvoiceByPaymentId(payment.id)
      .then((inv) => {
        if (active) setInvoice(inv)
      })
      .catch(() => {
        if (active) setInvoice(null)
      })
      .finally(() => {
        if (active) setInvoiceLoading(false)
      })
    return () => {
      active = false
    }
  }, [payment?.id])

  if (loading) return <LoadingSpinner label="Loading payment…" />

  if (!payment) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="Payment not found"
        description="This payment may have been removed."
        action={
          <Link to="/customer/payments" className="btn-primary">
            Back to payment history
          </Link>
        }
      />
    )
  }

  if (payment.customerId !== uid) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="Access denied"
        description="You can only view your own payments."
        action={
          <Link to="/customer/payments" className="btn-primary">
            Back to payment history
          </Link>
        }
      />
    )
  }

  const canRequestRefund =
    payment.paymentStatus === PAYMENT_STATUS.PAID && payment.refundStatus === REFUND_STATUS.NONE

  const handleRequestRefund = async (reason) => {
    setRefunding(true)
    try {
      await requestRefund(payment.id, reason)
      toast.success('Refund request submitted. Our team will review it shortly.')
      setRefundOpen(false)
    } catch (error) {
      toast.error(error?.message || 'Could not submit the refund request.')
    } finally {
      setRefunding(false)
    }
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Link
          to="/customer/payments"
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <ArrowLeft className="h-4 w-4" /> Back to payment history
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {payment.serviceTitle || 'Payment details'}
          </h1>
          <StatusBadge
            value={payment.paymentStatus}
            label={PAYMENT_STATUS_LABELS[payment.paymentStatus]}
            tone={STATUS_TONES[payment.paymentStatus] ?? 'slate'}
          />
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Payment summary</CardTitle>
                <CardDescription>Settlement details for this booking.</CardDescription>
              </div>
            </CardHeader>
            <div className="space-y-3">
              <Row label="Amount" value={formatCurrency(payment.amount)} />
              {Number(payment.discount) > 0 && (
                <Row label="Discount" value={`−${formatCurrency(payment.discount)}`} />
              )}
              <Row label="Total paid" value={formatCurrency(payment.finalAmount)} />
              <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                <Row label="Method" value={PAYMENT_METHOD_LABELS[payment.paymentMethod] ?? payment.paymentMethod} />
              </div>
              {payment.transactionId && (
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Transaction</span>
                  <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                    {payment.transactionId}
                  </span>
                </div>
              )}
              {payment.couponCode && <Row label="Coupon" value={payment.couponCode} />}
              {payment.bookingDate && <Row label="Booking date" value={payment.bookingDate} />}
              <Row label="Paid on" value={formatDate(payment.createdAt)} />
            </div>

            {payment.bookingId && (
              <Button as={Link} to={`/customer/bookings/${payment.bookingId}`} variant="secondary" fullWidth className="mt-5">
                View booking
              </Button>
            )}
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Refund status</CardTitle>
                <CardDescription>Request or track a refund.</CardDescription>
              </div>
            </CardHeader>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-500 dark:text-slate-400">Status</span>
                <StatusBadge
                  value={payment.refundStatus}
                  label={REFUND_STATUS_LABELS[payment.refundStatus]}
                  tone={REFUND_TONES[payment.refundStatus] ?? 'slate'}
                />
              </div>
              {payment.refundReason && (
                <p className="rounded-xl bg-slate-50 px-3 py-2.5 text-xs leading-relaxed text-slate-600 dark:bg-slate-800/40 dark:text-slate-300">
                  <span className="font-semibold">Reason: </span>
                  {payment.refundReason}
                </p>
              )}
              {canRequestRefund && (
                <Button
                  variant="danger"
                  fullWidth
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                  onClick={() => setRefundOpen(true)}
                >
                  Request refund
                </Button>
              )}
              {!canRequestRefund && payment.refundStatus !== REFUND_STATUS.NONE && (
                <p className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
                  <RotateCcw className="h-3.5 w-3.5" /> Your refund request is being processed.
                </p>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card className="p-0">
            <CardHeader className="px-6 pt-6">
              <div>
                <CardTitle>Invoice</CardTitle>
                <CardDescription>
                  {invoice ? `Invoice ${invoice.invoiceNumber} generated for this payment.` : 'An invoice appears once the payment settles.'}
                </CardDescription>
              </div>
              {invoice && (
                <Button size="sm" leftIcon={<Download className="h-4 w-4" />} onClick={() => downloadInvoicePdf(invoice)}>
                  Download PDF
                </Button>
              )}
            </CardHeader>
            <div className="px-6 pb-6">
              {invoiceLoading ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
                  ))}
                </div>
              ) : invoice ? (
                <InvoicePreview invoice={invoice} />
              ) : payment.paymentStatus === PAYMENT_STATUS.PENDING ? (
                <EmptyState
                  icon={Calendar}
                  title="Invoice pending"
                  description="For cash on service, the invoice is generated once the provider confirms your payment."
                />
              ) : (
                <EmptyState
                  icon={FileText}
                  title="No invoice yet"
                  description="This payment has not been invoiced."
                />
              )}
            </div>
          </Card>

          {invoice && (
            <Card className="p-0">
              <CardHeader className="px-6 pt-6">
                <div>
                  <CardTitle>More invoices</CardTitle>
                  <CardDescription>Quick reference for this payment.</CardDescription>
                </div>
              </CardHeader>
              <div className="px-6 pb-6">
                <InvoiceCard invoice={invoice} />
              </div>
            </Card>
          )}
        </div>
      </div>

      <RefundDialog
        open={refundOpen}
        payment={payment}
        loading={refunding}
        onConfirm={handleRequestRefund}
        onCancel={() => setRefundOpen(false)}
      />
    </div>
  )
}

export default PaymentDetailsPage
