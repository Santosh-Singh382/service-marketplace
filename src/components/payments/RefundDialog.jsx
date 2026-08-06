// RefundDialog — modal used by customers to request a refund on a paid
// payment, optionally with a reason. Matches the app's modal conventions.

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw, X } from 'lucide-react'
import Card from '../common/Card'
import Button from '../common/Button'
import { formatCurrency } from '../../utils'

/**
 * @param {{
 *   open: boolean,
 *   payment?: object,
 *   loading?: boolean,
 *   onConfirm?: (reason: string) => void,
 *   onCancel?: () => void,
 * }} props
 */
const RefundDialog = ({ open, payment, loading = false, onConfirm, onCancel }) => {
  const [reason, setReason] = useState('')

  const handleClose = () => {
    setReason('')
    onCancel?.()
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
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
            onClick={handleClose}
          >
            <div className="mx-auto my-4 w-full max-w-md sm:my-8" onClick={(e) => e.stopPropagation()}>
              <Card className="p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Request a refund</h3>
                    <p className="text-sm text-slate-500">
                      Refunds are credited back to your wallet once approved.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label="Close"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {payment && (
                  <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm dark:bg-slate-800/40">
                    <p className="truncate font-semibold text-slate-900 dark:text-white">
                      {payment.serviceTitle || 'Payment'}
                    </p>
                    <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                      Refund amount{' '}
                      <span className="font-bold text-slate-900 dark:text-white">
                        {formatCurrency(payment.finalAmount ?? payment.amount)}
                      </span>
                    </p>
                  </div>
                )}

                <div className="mt-5">
                  <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Reason <span className="text-slate-400">(optional)</span>
                  </label>
                  <textarea
                    className="input-field min-h-24 resize-none"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Tell us why you'd like a refund…"
                  />
                </div>

                <div className="mt-6 flex justify-end gap-3">
                  <Button variant="ghost" onClick={handleClose}>
                    Cancel
                  </Button>
                  <Button
                    variant="danger"
                    leftIcon={<RotateCcw className="h-4 w-4" />}
                    loading={loading}
                    onClick={() => onConfirm?.(reason.trim())}
                  >
                    Request refund
                  </Button>
                </div>
              </Card>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default RefundDialog
