// SupportTicketsPanel — admin inbox for support tickets: shows the open queue,
// lets an admin move a ticket through its status lifecycle, and falls back to
// a friendly empty state.

import { useEffect, useMemo, useState } from 'react'
import { LifeBuoy, MessageSquare } from 'lucide-react'
import Avatar from '../common/Avatar'
import EmptyState from '../EmptyState'
import { SUPPORT_STATUS, SUPPORT_STATUS_LABELS } from '../../constants'
import { updateTicketStatus } from '../../services/supportService'
import { cn } from '../../utils'

const STATUS_OPTIONS = Object.values(SUPPORT_STATUS)

const TONE = {
  [SUPPORT_STATUS.OPEN]: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/40 dark:bg-amber-900/30 dark:text-amber-300',
  [SUPPORT_STATUS.IN_PROGRESS]: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/40 dark:bg-sky-900/30 dark:text-sky-300',
  [SUPPORT_STATUS.RESOLVED]: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-900/30 dark:text-emerald-300',
  [SUPPORT_STATUS.CLOSED]: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
}

const formatWhen = (value) => {
  if (!value) return '—'
  const date = value?.toDate ? value.toDate() : new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString()
}

const SupportTicketsPanel = ({ tickets = [], loading = false }) => {
  const [list, setList] = useState(tickets)

  useEffect(() => {
    setList(tickets)
  }, [tickets])

  const open = useMemo(() => list.filter((t) => t.status !== SUPPORT_STATUS.CLOSED), [list])

  const handleStatusChange = async (ticket, status) => {
    setList((prev) => prev.map((t) => (t.id === ticket.id ? { ...t, status } : t)))
    await updateTicketStatus(ticket.id, status).catch(() => {})
  }

  if (loading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        ))}
      </div>
    )
  }

  if (open.length === 0) {
    return (
      <EmptyState
        icon={LifeBuoy}
        title="All caught up"
        description="Open support tickets from users will appear here."
      />
    )
  }

  return (
    <ul className="space-y-3">
      {open.map((ticket) => (
        <li
          key={ticket.id}
          className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:shadow-soft sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
        >
          <Avatar name={ticket.userEmail || ticket.userId} size="md" className="shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
              {ticket.subject || 'Support request'}
            </p>
            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
              {ticket.message || ticket.userEmail || '—'}
            </p>
            <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500">
              {ticket.userEmail || ticket.userId || 'User'} · {formatWhen(ticket.createdAt)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
                TONE[ticket.status] ?? TONE[SUPPORT_STATUS.OPEN]
              )}
            >
              <MessageSquare className="h-3 w-3" />
              {SUPPORT_STATUS_LABELS[ticket.status] ?? ticket.status}
            </span>
            <select
              value={ticket.status}
              onChange={(e) => handleStatusChange(ticket, e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-600 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:focus:ring-brand-900"
              aria-label="Update ticket status"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {SUPPORT_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default SupportTicketsPanel
