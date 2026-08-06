// ConfirmationModal — reusable confirmation dialog with framer-motion.
// Used for destructive or sensitive admin actions (delete, disable, reject).

import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, X } from 'lucide-react'
import Button from '../common/Button'

/**
 * @param {{
 *   open: boolean,
 *   title?: string,
 *   description?: React.ReactNode,
 *   confirmLabel?: string,
 *   cancelLabel?: string,
 *   tone?: 'danger'|'primary',
 *   loading?: boolean,
 *   onConfirm: () => void,
 *   onCancel: () => void,
 * }} props
 */
const ConfirmationModal = ({
  open = false,
  title = 'Are you sure?',
  description = 'This action cannot be undone.',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.18 }}
            className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2"
            role="alertdialog"
            aria-modal="true"
          >
            <div className="card p-6">
              <div className="flex items-start justify-between gap-3">
                <span
                  className={
                    tone === 'danger'
                      ? 'inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300'
                      : 'inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300'
                  }
                >
                  {tone === 'danger' ? <AlertTriangle className="h-6 w-6" /> : <AlertTriangle className="h-6 w-6" />}
                </span>
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={loading}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-50 dark:hover:bg-slate-800"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
              <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</div>
              <div className="mt-6 flex justify-end gap-3">
                <Button variant="ghost" onClick={onCancel} disabled={loading}>
                  {cancelLabel}
                </Button>
                <Button
                  variant={tone === 'danger' ? 'danger' : 'primary'}
                  onClick={onConfirm}
                  loading={loading}
                >
                  {confirmLabel}
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default ConfirmationModal
