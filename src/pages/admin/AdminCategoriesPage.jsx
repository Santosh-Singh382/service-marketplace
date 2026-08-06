// AdminCategoriesPage — manage the `categories` collection: add, edit, delete.

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FolderTree, Plus, Pencil, Trash2, X, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import PageHeader from '../../components/admin/PageHeader'
import DataTable from '../../components/admin/DataTable'
import ConfirmationModal from '../../components/admin/ConfirmationModal'
import CategoryIcon from '../../components/admin/CategoryIcon'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { createCategory, deleteCategory, updateCategory } from '../../services/categoryService'
import { COLLECTIONS } from '../../constants'
import { cn, formatDate } from '../../utils'

const EMPTY_FORM = { name: '', icon: '', description: '' }

const AdminCategoriesPage = () => {
  const { docs: categories, loading, error } = useRealtimeCollection({ collection: COLLECTIONS.CATEGORIES })

  const [editing, setEditing] = useState(null) // null | 'new' | category object
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)

  const openAdd = () => {
    setForm(EMPTY_FORM)
    setEditing('new')
  }

  const openEdit = (category) => {
    setForm({ name: category.name ?? '', icon: category.icon ?? '', description: category.description ?? '' })
    setEditing(category)
  }

  const handleSave = async () => {
    if (!form.name?.trim()) {
      toast.error('Category name is required.')
      return
    }
    setSaving(true)
    try {
      if (editing === 'new') {
        await createCategory(form)
        toast.success('Category added.')
      } else if (editing?.id) {
        await updateCategory(editing.id, form)
        toast.success('Category updated.')
      }
      setEditing(null)
      setForm(EMPTY_FORM)
    } catch (err) {
      toast.error(err?.message || 'Failed to save category.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    setSaving(true)
    try {
      await deleteCategory(deleting.id)
      toast.success(`Deleted "${deleting.name}".`)
      setDeleting(null)
    } catch (err) {
      toast.error(err?.message || 'Failed to delete category.')
    } finally {
      setSaving(false)
    }
  }

  const columns = [
    {
      key: 'name',
      header: 'Category',
      render: (c) => (
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
            <CategoryIcon name={c.icon} />
          </span>
          <div>
            <p className="font-medium">{c.name || 'Unnamed'}</p>
            {c.description && (
              <p className="max-w-md truncate text-xs text-slate-500">{c.description}</p>
            )}
          </div>
        </div>
      ),
    },
    { key: 'icon', header: 'Icon', render: (c) => <span className="text-sm text-slate-500">{c.icon || '—'}</span> },
    { key: 'created', header: 'Created', render: (c) => formatDate(c.createdAt) },
  ]

  const formField = 'input-field mt-1 w-full'

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Categories"
        title="Category management"
        subtitle="Organise the service categories shown across the marketplace."
        actions={
          <Button onClick={openAdd} leftIcon={<Plus className="h-4 w-4" />}>
            Add category
          </Button>
        }
      />

      <Card className="p-0">
        <DataTable
          columns={columns}
          data={categories}
          loading={loading}
          error={error}
          emptyTitle="No categories yet"
          emptyDescription="Add your first service category to get started."
          emptyIcon={FolderTree}
          actions={(c) => (
            <>
              <button
                type="button"
                onClick={() => openEdit(c)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-900/20"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleting(c)}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-900/20"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </>
          )}
        />
      </Card>

      {/* Add / edit modal */}
      <AnimatePresence>
        {editing && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !saving && setEditing(null)}
              className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2"
              role="dialog"
              aria-modal="true"
            >
              <Card className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold">
                      {editing === 'new' ? 'Add category' : `Edit ${editing.name ?? 'category'}`}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Fill in the category details below.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    disabled={saving}
                    className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-50 dark:hover:bg-slate-800"
                    aria-label="Close"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Name</label>
                    <input
                      className={formField}
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="e.g. Home Cleaning"
                      autoFocus
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                      Icon <span className="text-xs font-normal text-slate-400">(lucide icon name)</span>
                    </label>
                    <div className="flex gap-3">
                      <input
                        className={formField}
                        value={form.icon}
                        onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
                        placeholder="e.g. Sparkles, Wrench, Camera…"
                      />
                      <span
                        className={cn(
                          'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300',
                          form.icon ? 'text-brand-600 dark:text-brand-300' : ''
                        )}
                      >
                        <CategoryIcon name={form.icon} className="h-5 w-5" />
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Description</label>
                    <textarea
                      className={cn(formField, 'min-h-[80px] resize-none')}
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      placeholder="Short description of this category…"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                  <Button variant="ghost" onClick={() => setEditing(null)} disabled={saving}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave} loading={saving} leftIcon={<Sparkles className="h-4 w-4" />}>
                    {editing === 'new' ? 'Add category' : 'Save changes'}
                  </Button>
                </div>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete confirmation */}
      <ConfirmationModal
        open={!!deleting}
        title="Delete this category?"
        description={
          <>
            This permanently removes <span className="font-semibold text-slate-900 dark:text-white">{deleting?.name}</span>.
            Existing services keep their category label but it will no longer be listed.
          </>
        }
        confirmLabel="Delete category"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}

export default AdminCategoriesPage
