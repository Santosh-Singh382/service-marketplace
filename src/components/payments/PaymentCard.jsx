// PaymentCard — compact summary of a payment record. Used in the customer
// payment history and the provider earnings list.

import { motion } from 'framer-motion'
import { Banknote, CreditCard, ReceiptText, Wallet } from 'lucide-react'
import StatusBadge from '../admin/StatusBadge'
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  PAYMENT_STATUS_LABELS,
  REFUND_STATUS,
  REFUND_STATUS_LABELS,
} from '../../constants'
import { formatCurrency, formatDate } from '../../utils'
import { cn } from '../../utils'

const METHOD_ICONS = {
  [PAYMENT_METHODS.ONLINE]: CreditCard,
  [PAYMENT_METHODS.CASH]: Banknote,
  [PAYMENT_METHODS.WALLET]: Wallet,
}

const STATUS_TONES = {
  [PAYMENT_STATUS.PAID]: 'emerald',
  [PAYMENT_STATUS.PENDING]: 'amber',
  [PAYMENT_STATUS.FAILED]: 'rose',
  [PAYMENT_STATUS.REFUNDED]: 'sky',
}

/**
 * @param {{
 *   payment: object,
 *   actions?: React.ReactNode,
 *   index?: number,
 *   className?: string,
 * }} props
 */
const PaymentCard = ({ payment, actions, index = 0, className = '' }) => {
  const MethodIcon = METHOD_ICONS[payment.paymentMethod] ?? CreditCard
  const tone = STATUS_TONES[payment.paymentStatus] ?? 'slate'
  const hasRefund = payment.refundStatus && payment.refundStatus !== REFUND_STATUS.NONE

  return (
    <motion.li
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      className={cn(
        'flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900',
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-4">
        <span
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
            tone === 'emerald' && 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400',
            tone === 'amber' && 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400',
            tone === 'rose' && 'bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400',
            tone === 'sky' && 'bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-400',
            tone === 'slate' && 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
          )}
        >
          <MethodIcon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
              {payment.serviceTitle || 'Payment'}
            </p>
            {payment.invoiceNumber && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <ReceiptText className="h-3 w-3" /> {payment.invoiceNumber}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {formatDate(payment.createdAt)} · {PAYMENT_METHOD_LABELS[payment.paymentMethod] ?? payment.paymentMethod}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-3 sm:gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            value={payment.paymentStatus}
            label={PAYMENT_STATUS_LABELS[payment.paymentStatus]}
            tone={tone}
          />
          {hasRefund && (
            <StatusBadge
              value={payment.refundStatus}
              label={REFUND_STATUS_LABELS[payment.refundStatus]}
              tone={payment.refundStatus === REFUND_STATUS.REQUESTED ? 'amber' : 'sky'}
            />
          )}
        </div>
        <p className="text-sm font-bold text-slate-900 dark:text-white">
          {formatCurrency(payment.finalAmount ?? payment.amount)}
        </p>
        {actions && <div className="flex items-center gap-1">{actions}</div>}
      </div>
    </motion.li>
  )
}

export default PaymentCard
