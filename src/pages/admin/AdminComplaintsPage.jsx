// AdminComplaintsPage — review and resolve user complaints.

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Eye, MessageSquareWarning, X } from 'lucide-react'
import { toast } from 'react-hot-toast'
import PageHeader from '../../components/admin/PageHeader'
import SearchBar from '../../components/SearchBar'
import FilterDropdown from '../../components/admin/FilterDropdown'
import DataTable from '../../components/admin/DataTable'
import StatusBadge from '../../components/admin/StatusBadge'
import Card from '../../components/common/Card'
import Avatar from '../../components/common/Avatar'
import Button from '../../components/common/Button'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { replyToComplaint, updateComplaintStatus } from '../../services/complaintService'
import { COLLECTIONS, COMPLAINT_STATUS, COMPLAINT_STATUS_LABELS } from '../../constants'
import { formatDate } from '../../utils'

const STATUS_TONES = {
  [COMPLAINT_STATUS.OPEN]: 'amber',
  [COMPLAINT_STATUS.IN_PROGRESS]: 'sky',
  [COMPLAINT_STATUS.RESOLVED]: 'emerald',
  [COMPLAINT_STATUS.CLOSED]: 'slate',
}

const statusOptions = [
  { value: 'all', label: 'All statuses' },
  ...Object.values(COMPLAINT_STATUS).map((status) => ({
    value: status,
    label: COMPLAINT_STATUS_LABELS[status],
  })),
]

const AdminComplaintsPage = () => {
  const { docs: complaints, loading, error } = useRealtimeCollection({
    collection: COLLECTIONS.COMPLAINTS,
  })

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [reply, setReply] = useState('')
  const [busy, setBusy] = useState(false)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return complaints.filter((c) => {
      const statusOk = statusFilter === 'all' || c.status === statusFilter
      const searchOk =
        !term ||
        c.subject?.toLowerCase().includes(term) ||
        c.userName?.toLowerCase().includes(term) ||
        c.message?.toLowerCase().includes(term)
      return statusOk && searchOk
    })
  }, [complaints, search, statusFilter])

  const openComplaint = (complaint) => {
    setSelected(complaint)
    setReply(complaint.adminReply ?? '')
  }

  const changeStatus = async (complaint, status) => {
    try {
      await updateComplaintStatus(complaint.id, status)
      toast.success(`Complaint marked ${COMPLAINT_STATUS_LABELS[status].toLowerCase()}.`)
      setSelected((prev) => (prev ? { ...prev, status } : prev))
    } catch {
      toast.error('Could not update the complaint.')
    }
  }

  const sendReply = async () => {
    if (!reply.trim()) {
      toast.error('Write a reply first.')
      return
    }
    setBusy(true)
    try {
      await replyToComplaint(selected, reply)
      toast.success('Reply sent and complaint resolved.')
      setSelected(null)
    } catch {
      toast.error('Could not send the reply.')
    } finally {
      setBusy(false)
    }
  }

  const columns = [
    {
      key: 'reporter',
      header: 'Reporter',
      render: (c) => (
        <div className="flex items-center gap-2">
          <Avatar name={c.userName} src={c.userPhoto} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium">{c.userName || 'Anonymous'}</p>
            <p className="text-xs text-slate-500 capitalize">{c.role || 'user'}</p>
          </div>
        </div>
      ),
    },
    { key: 'subject', header: 'Subject', render: (c) => <span className="font-medium">{c.subject || '—'}</span> },
    {
      key: 'message',
      header: 'Message',
      render: (c) => (
        <span className="line-clamp-1 max-w-xs text-slate-600 dark:text-slate-300">{c.message || '—'}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => (
        <StatusBadge value={c.status} label={COMPLAINT_STATUS_LABELS[c.status]} tone={STATUS_TONES[c.status]} />
      ),
    },
    { key: 'created', header: 'Submitted', render: (c) => formatDate(c.createdAt) },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Complaints"
        title="Complaint management"
        subtitle="Review issues raised by users and keep them resolved."
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search subject, reporter, message…"
          className="lg:max-w-sm"
        />
        <FilterDropdown
          label="Status"
          options={statusOptions}
          value={statusFilter}
          onChange={setStatusFilter}
          className="w-full sm:w-44"
        />
      </div>

      <Card className="p-0">
        <DataTable
          columns={columns}
          data={filtered}
          loading={loading}
          error={error}
          emptyTitle="No complaints"
          emptyDescription="Complaints users submit will appear here."
          emptyIcon={MessageSquareWarning}
          actions={(c) => (
            <button
              type="button"
              onClick={() => openComplaint(c)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Eye className="h-3.5 w-3.5" /> Review
            </button>
          )}
        />
      </Card>

      {/* Complaint detail modal */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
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
              onClick={() => setSelected(null)}
            >
              <div className="mx-auto my-4 w-full max-w-lg sm:my-8" onClick={(e) => e.stopPropagation()}>
                <Card className="h-auto min-h-fit overflow-visible p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={selected.userName} src={selected.userPhoto} size="md" />
                      <div>
                        <p className="text-sm font-semibold">{selected.userName || 'Anonymous'}</p>
                        <p className="text-xs text-slate-500">
                          {selected.role || 'user'} · submitted {formatDate(selected.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge
                        value={selected.status}
                        label={COMPLAINT_STATUS_LABELS[selected.status]}
                        tone={STATUS_TONES[selected.status]}
                      />
                      <button
                        type="button"
                        onClick={() => setSelected(null)}
                        className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                        aria-label="Close details"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">{selected.subject}</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {selected.message}
                  </p>

                  {selected.adminReply && (
                    <div className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm dark:bg-emerald-950/30">
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        Admin reply
                      </p>
                      <p className="mt-1 text-slate-700 dark:text-slate-200">{selected.adminReply}</p>
                    </div>
                  )}

                  <div className="mt-6">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Reply to complaint</p>
                    <textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      rows={3}
                      placeholder="Explain how this will be handled…"
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-slate-900"
                    />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        {Object.values(COMPLAINT_STATUS)
                          .filter((s) => s !== selected.status)
                          .map((s) => (
                            <Button key={s} variant="secondary" size="sm" onClick={() => changeStatus(selected, s)}>
                              Mark {COMPLAINT_STATUS_LABELS[s].toLowerCase()}
                            </Button>
                          ))}
                      </div>
                      <Button size="sm" loading={busy} onClick={sendReply}>
                        Send reply
                      </Button>
                    </div>
                  </div>
                </Card>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export default AdminComplaintsPage
