// ReviewCard — a single review: author, stars, comment, photos, optional
// edit/delete actions for the author and a slot for the provider reply.

import { Pencil, Trash2 } from 'lucide-react'
import Avatar from '../common/Avatar'
import StarRating from './StarRating'
import { formatDate } from '../../utils'

const ReviewCard = ({ review = {}, canManage = false, onEdit, onDelete, children = null }) => {
  const images = Array.isArray(review.images) ? review.images : []

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-start gap-3">
        <Avatar name={review.customerName} src={review.customerPhoto} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">
                {review.customerName || 'Customer'}
              </p>
              <p className="text-xs text-slate-400">{formatDate(review.createdAt)}</p>
            </div>
            {canManage && (
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => onEdit?.(review)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-slate-800"
                  title="Edit review"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete?.(review)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/20"
                  title="Delete review"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <StarRating value={Number(review.rating) || 0} size="sm" className="mt-1" />

          {review.comment && (
            <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {review.comment}
            </p>
          )}

          {images.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {images.map((url, index) => (
                <a key={`${url}-${index}`} href={url} target="_blank" rel="noreferrer">
                  <img
                    src={url}
                    alt={`Review photo ${index + 1}`}
                    className="h-20 w-20 rounded-xl object-cover"
                  />
                </a>
              ))}
            </div>
          )}

          {children}
        </div>
      </div>
    </div>
  )
}

export default ReviewCard
