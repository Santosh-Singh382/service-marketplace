// InvoicePreview — print-friendly invoice layout rendered from an invoice
// document. Mirrors the fields produced by the PDF generator.

import { Calendar, FileText, UserRound, Wallet } from 'lucide-react'
import { formatCurrency, formatDate } from '../../utils'

const DetailRow = ({ label, value }) => (
  <div>
    <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
    <p className="mt-0.5 break-words font-medium text-slate-800 dark:text-slate-100">{value || '—'}</p>
  </div>
)

const money = (value) => formatCurrency(value, { maximumFractionDigits: 2 })

/** @param {{ invoice: object }} props */
const InvoicePreview = ({ invoice }) => {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-6 py-5 dark:border-slate-800 dark:bg-slate-800/40">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white shadow-soft">
            <FileText className="h-5 w-5" />
          </span>
          <div>
            <p className="text-lg font-bold text-slate-900 dark:text-white">Invoice</p>
            <p className="font-mono text-xs font-semibold text-brand-600 dark:text-brand-300">
              {invoice.invoiceNumber}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-wider text-slate-400">Payment status</p>
          <span className="mt-1 inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
            {invoice.paymentStatus || 'Paid'}
          </span>
        </div>
      </div>

      <div className="space-y-6 px-6 py-6">
        {/* Parties + service */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <DetailRow label="Billed to" value={invoice.customerName} />
          <DetailRow label="Provider" value={invoice.providerName} />
          <DetailRow label="Service" value={invoice.serviceTitle} />
          <div className="space-y-3">
            <DetailRow label="Booking date" value={invoice.bookingDate} />
            <DetailRow label="Payment date" value={formatDate(invoice.paymentDate)} />
          </div>
        </div>

        {/* Amounts */}
        <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800/40">
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Subtotal</span>
              <span className="font-semibold text-slate-800 dark:text-slate-100">{money(invoice.amount)}</span>
            </div>
            {Number(invoice.discount) > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Discount</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  −{money(invoice.discount)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-700">
              <span className="font-semibold text-slate-900 dark:text-white">Total paid</span>
              <span className="text-lg font-bold text-slate-900 dark:text-white">
                {money(invoice.finalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Wallet className="h-4 w-4" />
            {invoice.paymentMethod ? invoice.paymentMethod.charAt(0).toUpperCase() + invoice.paymentMethod.slice(1) : '—'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4" />
            Issued {formatDate(invoice.createdAt)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <UserRound className="h-4 w-4" />
            ServiceHub Marketplace
          </span>
        </div>

        <p className="border-t border-slate-100 pt-4 text-center text-xs italic text-slate-400 dark:border-slate-800 dark:text-slate-500">
          Thank you for choosing ServiceHub — we appreciate your business.
        </p>
      </div>
    </div>
  )
}

export default InvoicePreview
