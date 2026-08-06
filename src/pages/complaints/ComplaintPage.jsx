// ComplaintPage — shared customer/provider page to report an issue and track
// its resolution. Submissions go to the `complaints` collection, which admins
// review and answer from the admin panel.

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Clock3, Flag, Inbox, Loader2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import Button from '../../components/common/Button'
import EmptyState from '../../components/EmptyState'
import StatusBadge from '../../components/admin/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { createComplaint, getComplaintsByUser } from '../../services/complaintService'
import { COMPLAINT_STATUS, COMPLAINT_STATUS_LABELS } from '../../constants'
import { formatDate } from '../../utils'

const STATUS_TONES = {
  [COMPLAINT_STATUS.OPEN]: 'amber',
  [COMPLAINT_STATUS.IN_PROGRESS]: 'sky',
  [COMPLAINT_STATUS.RESOLVED]: 'emerald',
  [COMPLAINT_STATUS.CLOSED]: 'slate',
}

const RELATED_OPTIONS = ['Booking', 'Service', 'Payment', 'Account', 'Other']

const emptyForm = () => ({ subject: '', relatedType: 'Booking', message: '' })

const ComplaintPage = () => {
  const { profile } = useAuth()
  const uid = profile?.id
  const [form, setForm] = useState(emptyForm())
  const [submitting, setSubmitting] = useState(false)
  const [complaints, setComplaints] = useState(null)

  const load = () => {
    getComplaintsByUser(uid)
      .then(setComplaints)
      .catch((error) => {
        console.error('Failed to load complaints:', error)
        setComplaints([])
      })
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid])

  const submit = async () => {
    if (!form.subject.trim()) {
      toast.error('Give your report a short subject.')
      return
    }
    if (!form.message.trim()) {
      toast.error('Please describe the issue.')
      return
    }
    setSubmitting(true)
    try {
      await createComplaint({
        userId: uid,
        userName: profile?.name || 'User',
        userPhoto: profile?.photo || '',
        role: profile?.role || '',
        subject: form.subject,
        relatedType: form.relatedType,
        message: form.message,
      })
      toast.success('Your report was submitted. We’ll get back to you shortly.')
      setForm(emptyForm())
      load()
    } catch (err) {
      toast.error(err?.message || 'Could not submit your report.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Report an issue</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Tell us what went wrong and track how it gets resolved.
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>New report</CardTitle>
              <CardDescription>We usually respond within 1–2 business days.</CardDescription>
            </div>
          </CardHeader>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Subject</label>
              <input
                className="input-field w-full"
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                placeholder="e.g. Booking was not honoured"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Related to</label>
              <select
                className="input-field w-full"
                value={form.relatedType}
                onChange={(e) => setForm((f) => ({ ...f, relatedType: e.target.value }))}
              >
                {RELATED_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Details</label>
              <textarea
                rows={5}
                className="input-field w-full resize-none"
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                placeholder="Describe what happened, including any relevant dates or booking numbers."
              />
            </div>

            <div className="flex justify-end">
              <Button loading={submitting} leftIcon={<Flag className="h-4 w-4" />} onClick={submit}>
                Submit report
              </Button>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Your reports</CardTitle>
              <CardDescription>Track the status of everything you’ve submitted.</CardDescription>
            </div>
          </CardHeader>

          {complaints === null ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading your reports…
            </div>
          ) : complaints.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No reports yet"
              description="Complaints you submit will show up here with their status."
            />
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {complaints.map((complaint) => (
                <li key={complaint.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {complaint.subject}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {complaint.relatedType || 'General'} · submitted {formatDate(complaint.createdAt)}
                      </p>
                    </div>
                    <StatusBadge
                      value={complaint.status}
                      label={COMPLAINT_STATUS_LABELS[complaint.status]}
                      tone={STATUS_TONES[complaint.status]}
                    />
                  </div>

                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {complaint.message}
                  </p>

                  {complaint.status === COMPLAINT_STATUS.OPEN && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                      <Clock3 className="h-3.5 w-3.5" /> Awaiting review
                    </p>
                  )}
                  {complaint.status === COMPLAINT_STATUS.RESOLVED && complaint.adminReply && (
                    <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm dark:bg-emerald-950/30">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Admin response
                      </p>
                      <p className="mt-1 text-slate-700 dark:text-slate-200">{complaint.adminReply}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}

export default ComplaintPage
