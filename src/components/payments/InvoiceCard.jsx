// InvoiceCard — summary of an invoice with quick view + download actions.

import { Download, FileText } from 'lucide-react'
import { downloadInvoicePdf } from '../../services/invoiceService'
import { formatCurrency, formatDate } from '../../utils'

/**
 * @param {{
 *   invoice: object,
 *   onView?: (invoice: object) => void,
 * }} props
 */
const InvoiceCard = ({ invoice, onView }) => {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
          <FileText className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-mono text-sm font-bold text-slate-900 dark:text-white">
            {invoice.invoiceNumber}
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
            {invoice.serviceTitle || 'Service'} · {formatDate(invoice.paymentDate)}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <p className="text-sm font-bold text-slate-900 dark:text-white">
          {formatCurrency(invoice.finalAmount)}
        </p>
        <button
          type="button"
          onClick={onView}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <FileText className="h-3.5 w-3.5" /> View
        </button>
        <button
          type="button"
          onClick={() => downloadInvoicePdf(invoice)}
          className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
          aria-label={`Download ${invoice.invoiceNumber}`}
        >
          <Download className="h-3.5 w-3.5" /> PDF
        </button>
      </div>
    </div>
  )
}

export default InvoiceCard
