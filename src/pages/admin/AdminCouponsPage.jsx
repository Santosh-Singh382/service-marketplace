// AdminCouponsPage — create, manage and retire promotional coupon codes.

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, Tag, Trash2, X } from 'lucide-react'
import { toast } from 'react-hot-toast'
import PageHeader from '../../components/admin/PageHeader'
import SearchBar from '../../components/SearchBar'
import DataTable from '../../components/admin/DataTable'
import StatusBadge from '../../components/admin/StatusBadge'
import ConfirmationModal from '../../components/admin/ConfirmationModal'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import { createCoupon, deleteCoupon, getCoupons, isCouponActive, updateCoupon } from '../../services/couponService'
import { COUPON_TYPES } from '../../constants'
import { formatCurrency, formatDate } from '../../utils'

const emptyForm = () => ({
  code: '',
  discountType: COUPON_TYPES.PERCENT,
  discountValue: '',
  minSpend: '',
  maxUses: '',
  expiresAt: '',
  description: '',
  active: true,
})

const discountLabel = (coupon) =>
  coupon.discountType === COUPON_TYPES.PERCENT
    ? `${coupon.discountValue}% off`
    : `${formatCurrency(coupon.discountValue)} off`

const AdminCouponsPage = () => {
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState(emptyForm())
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const load = () => {
    setLoading(true)
    getCoupons()
      .then(setCoupons)
      .catch(() => toast.error('Could not load coupons.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return coupons
    return coupons.filter(
      (c) => c.code?.toLowerCase().includes(term) || c.description?.toLowerCase().includes(term)
    )
  }, [coupons, search])

  const submit = async () => {
    const code = form.code?.trim()
    if (!code) {
      toast.error('Coupon code is required.')
      return
    }
    if (!form.discountValue || Number(form.discountValue) <= 0) {
      toast.error('Discount value must be positive.')
      return
    }
    setSaving(true)
    try {
      await createCoupon({
        code,
        discountType: form.discountType,
        discountValue: form.discountValue,
        minSpend: form.minSpend || 0,
        maxUses: form.maxUses || 0,
        expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
        description: form.description,
        active: form.active,
      })
      toast.success(`Coupon ${code.toUpperCase()} created.`)
      setShowCreate(false)
      setForm(emptyForm())
      load()
    } catch (err) {
      toast.error(err?.message || 'Could not create the coupon.')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (coupon) => {
    try {
      await updateCoupon(coupon.id, { active: !(coupon.active === false) })
      toast.success(coupon.active === false ? 'Coupon enabled.' : 'Coupon disabled.')
      load()
    } catch {
      toast.error('Could not update the coupon.')
    }
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setDeleteBusy(true)
    try {
      await deleteCoupon(deleting.id)
      toast.success('Coupon deleted.')
      setDeleting(null)
      load()
    } catch {
      toast.error('Could not delete the coupon.')
    } finally {
      setDeleteBusy(false)
    }
  }

  const inputClass = 'input-field w-full'

  const columns = [
    {
      key: 'code',
      header: 'Code',
      render: (c) => (
        <div>
          <p className="font-mono font-bold text-indigo-600 dark:text-indigo-300">{c.code}</p>
          <p className="max-w-[220px] truncate text-xs text-slate-500">{c.description || '—'}</p>
        </div>
      ),
    },
    { key: 'discount', header: 'Discount', render: (c) => <span className="font-semibold">{discountLabel(c)}</span> },
    {
      key: 'min',
      header: 'Min. spend',
      render: (c) => <span className="text-slate-600 dark:text-slate-300">{c.minSpend ? formatCurrency(c.minSpend) : '—'}</span>,
    },
    {
      key: 'used',
      header: 'Usage',
      render: (c) => (
        <span className="text-slate-600 dark:text-slate-300">
          {c.usedCount ?? 0}{c.maxUses ? ` / ${c.maxUses}` : ''}
        </span>
      ),
    },
    {
      key: 'expiry',
      header: 'Expires',
      render: (c) => <span className="text-slate-600 dark:text-slate-300">{c.expiresAt ? formatDate(c.expiresAt) : 'Never'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) =>
        isCouponActive(c) ? (
          <StatusBadge value="active" label="Active" tone="emerald" />
        ) : (
          <StatusBadge value="expired" label={c.active === false ? 'Disabled' : 'Expired'} tone="slate" />
        ),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Coupons"
        title="Coupon management"
        subtitle="Create discount codes and keep track of their usage."
        action={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setShowCreate(true)}>
            New coupon
          </Button>
        }
      />

      <SearchBar value={search} onChange={setSearch} placeholder="Search code or description…" className="lg:max-w-sm" />

      <Card className="p-0">
        <DataTable
          columns={columns}
          data={filtered}
          loading={loading}
          emptyTitle="No coupons yet"
          emptyDescription="Create your first coupon to start offering discounts."
          emptyIcon={Tag}
          actions={(c) => (
            <>
              <button
                type="button"
                onClick={() => toggleActive(c)}
                className="inline-flex items-center rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {c.active === false ? 'Enable' : 'Disable'}
              </button>
              <button
                type="button"
                onClick={() => setDeleting(c)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </>
          )}
        />
      </Card>

      {/* Create coupon modal */}
      <AnimatePresence>
        {showCreate && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreate(false)}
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
              onClick={() => setShowCreate(false)}
            >
              <div className="mx-auto my-4 w-full max-w-lg sm:my-8" onClick={(e) => e.stopPropagation()}>
                <Card className="h-auto min-h-fit overflow-visible p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">Create coupon</h3>
                      <p className="text-sm text-slate-500">Customers can apply this code to their bookings.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCreate(false)}
                      className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                      aria-label="Close"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Code</label>
                      <input
                        className={inputClass}
                        value={form.code}
                        onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                        placeholder="SAVE20"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Type</label>
                        <select
                          className={inputClass}
                          value={form.discountType}
                          onChange={(e) => setForm((f) => ({ ...f, discountType: e.target.value }))}
                        >
                          <option value={COUPON_TYPES.PERCENT}>Percentage (%)</option>
                          <option value={COUPON_TYPES.FIXED}>Fixed amount ($)</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Value</label>
                        <input
                          type="number"
                          min="0"
                          className={inputClass}
                          value={form.discountValue}
                          onChange={(e) => setForm((f) => ({ ...f, discountValue: e.target.value }))}
                          placeholder={form.discountType === COUPON_TYPES.PERCENT ? '20' : '10'}
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Min. spend</label>
                        <input
                          type="number"
                          min="0"
                          className={inputClass}
                          value={form.minSpend}
                          onChange={(e) => setForm((f) => ({ ...f, minSpend: e.target.value }))}
                          placeholder="0 = no minimum"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Max uses</label>
                        <input
                          type="number"
                          min="0"
                          className={inputClass}
                          value={form.maxUses}
                          onChange={(e) => setForm((f) => ({ ...f, maxUses: e.target.value }))}
                          placeholder="0 = unlimited"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Expires</label>
                      <input
                        type="date"
                        className={inputClass}
                        value={form.expiresAt}
                        onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Description</label>
                      <input
                        className={inputClass}
                        value={form.description}
                        onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                        placeholder="e.g. Summer cleaning special"
                      />
                    </div>

                    <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={form.active}
                        onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
                        className="h-4 w-4 rounded border-slate-300 text-brand-600"
                      />
                      Active immediately
                    </label>
                  </div>

                  <div className="mt-6 flex justify-end gap-3">
                    <Button variant="ghost" onClick={() => setShowCreate(false)}>
                      Cancel
                    </Button>
                    <Button onClick={submit} loading={saving}>
                      Create coupon
                    </Button>
                  </div>
                </Card>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ConfirmationModal
        open={!!deleting}
        title={`Delete coupon "${deleting?.code ?? ''}"?`}
        description="Customers will no longer be able to use this code. This cannot be undone."
        confirmLabel="Delete coupon"
        loading={deleteBusy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}

export default AdminCouponsPage
