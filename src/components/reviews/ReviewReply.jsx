// ReviewReply — a provider's reply to a review: display block and an inline
// composer used on the provider reviews page.

import { useState } from 'react'
import { motion } from 'framer-motion'
import { MessageSquareReply, Send, X } from 'lucide-react'
import Avatar from '../common/Avatar'
import Button from '../common/Button'
import { formatDate } from '../../utils'

const ReviewReply = ({ review = {}, providerName = '', onReply }) => {
  const reply = review.providerReply
  const [text, setText] = useState('')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    if (!text.trim()) return
    setSaving(true)
    try {
      await onReply(text.trim())
      setText('')
      setEditing(false)
    } finally {
      setSaving(false)
    }
  }

  if (reply) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-3 rounded-xl border-l-4 border-brand-300 bg-brand-50/60 p-3.5 dark:border-brand-700 dark:bg-brand-900/20"
      >
        <div className="flex items-center gap-2">
          <Avatar name={reply.providerName || providerName} size="sm" />
          <div>
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
              {reply.providerName || providerName || 'Provider'}
              <span className="ml-2 font-normal text-slate-400">{formatDate(reply.repliedAt)}</span>
            </p>
          </div>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {reply.text}
        </p>
      </motion.div>
    )
  }

  return (
    <div className="mt-3">
      {editing ? (
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            placeholder={`Reply as ${providerName || 'provider'}…`}
            className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <div className="mt-2 flex justify-end gap-2">
            <Button size="sm" variant="ghost" leftIcon={<X className="h-3.5 w-3.5" />} onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button size="sm" loading={saving} leftIcon={<Send className="h-3.5 w-3.5" />} onClick={submit}>
              Post reply
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline dark:text-brand-300"
        >
          <MessageSquareReply className="h-3.5 w-3.5" /> Reply to review
        </button>
      )}
    </div>
  )
}

export default ReviewReply
