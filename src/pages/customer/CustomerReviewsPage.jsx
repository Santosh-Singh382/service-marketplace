// CustomerReviewsPage — write reviews for completed bookings, upload photos,
// edit and delete the reviews the customer has already given.

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ImagePlus, Star, X } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import Card, { CardHeader, CardTitle, CardDescription } from '../../components/common/Card'
import Button from '../../components/common/Button'
import EmptyState from '../../components/EmptyState'
import LoadingSpinner from '../../components/LoadingSpinner'
import ConfirmationModal from '../../components/admin/ConfirmationModal'
import StarRating from '../../components/reviews/StarRating'
import ReviewCard from '../../components/reviews/ReviewCard'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import {
  createReview,
  deleteReview,
  getReviewsByCustomer,
  updateReview,
} from '../../services/reviewService'
import { buildImagePath, deleteFile } from '../../services/uploadService'
import useUpload from '../../hooks/useUpload'
import { BOOKING_STATUS, COLLECTIONS, STORAGE_FOLDERS } from '../../constants'

const MAX_IMAGES = 4

// An attachment is either an already-uploaded url (string) or a pending File
// with an object-URL preview.
const isUrl = (item) => typeof item === 'string'

const CustomerReviewsPage = () => {
  const { profile } = useAuth()
  const uid = profile?.id
  const [reviews, setReviews] = useState(null)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [saving, setSaving] = useState(false)

  // Composer state
  const [bookingId, setBookingId] = useState('')
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [attachments, setAttachments] = useState([])
  const [uploadingImages, setUploadingImages] = useState(false)
  const fileInputRef = useRef(null)
  const { uploadFile: uploadReviewImage } = useUpload()

  const { docs: bookings } = useRealtimeCollection({
    collection: COLLECTIONS.BOOKINGS,
    field: 'customerId',
    value: uid,
  })

  const loadReviews = () => {
    getReviewsByCustomer(uid)
      .then(setReviews)
      .catch((error) => {
        console.error('Failed to load reviews:', error)
        setReviews([])
      })
  }

  useEffect(() => {
    loadReviews()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid])

  const reviewedBookingIds = useMemo(
    () => new Set((reviews ?? []).map((r) => r.bookingId).filter(Boolean)),
    [reviews]
  )

  const eligible = useMemo(
    () =>
      (bookings ?? [])
        .filter((b) => b.status === BOOKING_STATUS.COMPLETED && !reviewedBookingIds.has(b.id))
        .sort((a, b) => String(b.bookingDate ?? '').localeCompare(String(a.bookingDate ?? ''))),
    [bookings, reviewedBookingIds]
  )

  const resetComposer = () => {
    setBookingId('')
    setRating(0)
    setComment('')
    setAttachments([])
    setEditing(null)
  }

  const addImages = (fileList) => {
    const files = Array.from(fileList || [])
    const room = MAX_IMAGES - attachments.length
    const accepted = []
    for (const file of files) {
      if (accepted.length >= room) break
      if (!file.type.startsWith('image/')) {
        toast.error(`"${file.name}" is not an image.`)
        continue
      }
      accepted.push({ file, preview: URL.createObjectURL(file) })
    }
    if (accepted.length > 0) {
      setAttachments((prev) => [...prev, ...accepted])
      toast.success(`${accepted.length} image${accepted.length === 1 ? '' : 's'} added.`)
    }
  }

  const removeAttachment = (item) => {
    if (isUrl(item)) {
      setAttachments((prev) => prev.filter((a) => a !== item))
      deleteFile(item).catch(() => {})
    } else {
      setAttachments((prev) => prev.filter((a) => a !== item))
      URL.revokeObjectURL(item.preview)
    }
  }

  // Upload the pending files and return the final url list (kept urls + new).
  const resolveImages = async () => {
    const kept = attachments.filter(isUrl)
    const pending = attachments.filter((a) => !isUrl(a))
    if (pending.length === 0) return kept
    setUploadingImages(true)
    const urls = []
    for (const item of pending) {
      const path = buildImagePath({ uid, folder: STORAGE_FOLDERS.REVIEW_IMAGES, fileName: item.file.name })
      try {
        urls.push(await uploadReviewImage(item.file, path))
      } catch (error) {
        console.error('Image upload failed:', error)
        toast.error(`Failed to upload ${item.file.name}.`)
      }
      URL.revokeObjectURL(item.preview)
    }
    setUploadingImages(false)
    return [...kept, ...urls]
  }

  const handleSubmit = async () => {
    const selectedBooking = bookings?.find((b) => b.id === bookingId)
    if (!selectedBooking) {
      toast.error('Please choose a completed booking.')
      return
    }
    if (!rating) {
      toast.error('Please pick a star rating.')
      return
    }
    setSaving(true)
    try {
      const images = await resolveImages()
      await createReview({
        bookingId: selectedBooking.id,
        serviceId: selectedBooking.serviceId,
        serviceTitle: selectedBooking.serviceTitle,
        providerId: selectedBooking.providerId,
        customerId: uid,
        customerName: profile?.name,
        customerPhoto: profile?.photo,
        rating,
        comment,
        images,
      })
      toast.success('Review published!')
      resetComposer()
      loadReviews()
    } catch (error) {
      console.error('Failed to create review:', error)
      toast.error(error?.message || 'Could not publish the review.')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveEdit = async () => {
    if (!editing) return
    if (!rating) {
      toast.error('Please pick a star rating.')
      return
    }
    setSaving(true)
    try {
      const images = await resolveImages()
      await updateReview(editing.id, { rating, comment, images })
      toast.success('Review updated.')
      resetComposer()
      loadReviews()
    } catch (error) {
      console.error('Failed to update review:', error)
      toast.error(error?.message || 'Could not update the review.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    try {
      await deleteReview(deleting.id)
      ;(deleting.images ?? []).forEach((url) => deleteFile(url).catch(() => {}))
      toast.success('Review deleted.')
      setDeleting(null)
      loadReviews()
    } catch (error) {
      console.error('Failed to delete review:', error)
      toast.error('Could not delete the review.')
    }
  }

  const startEdit = (review) => {
    setEditing(review)
    setBookingId(review.bookingId ?? '')
    setRating(Number(review.rating) || 0)
    setComment(review.comment ?? '')
    setAttachments((review.images ?? []).map((url) => url))
  }

  if (reviews === null) return <LoadingSpinner label="Loading your reviews…" />

  const isEditing = Boolean(editing)
  const isBusy = saving || uploadingImages

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My reviews</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Rate completed services and manage reviews you have already written.
        </p>
      </motion.div>

      {/* Composer / editor */}
      <Card className="p-6">
        <CardHeader>
          <div>
            <CardTitle>{isEditing ? 'Edit review' : 'Write a review'}</CardTitle>
            <CardDescription>
              {isEditing
                ? `${editing.serviceTitle || 'Service'} · ${editing.bookingId ? `Booking ${editing.bookingId}` : ''}`
                : 'Share feedback on a completed service.'}
            </CardDescription>
          </div>
          {isEditing && (
            <Button size="sm" variant="ghost" leftIcon={<X className="h-3.5 w-3.5" />} onClick={resetComposer}>
              Cancel
            </Button>
          )}
        </CardHeader>

        {!isEditing && eligible.length === 0 && reviews.length > 0 && (
          <p className="mb-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
            You&apos;ve reviewed all of your completed services. New reviews unlock after a
            booking is completed.
          </p>
        )}

        {!isEditing && eligible.length === 0 && reviews.length === 0 && (
          <p className="mb-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
            Complete a booking and you&apos;ll be able to review it here.
          </p>
        )}

        <div className="space-y-5">
          {!isEditing && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                Completed service
              </label>
              <select
                value={bookingId}
                onChange={(e) => setBookingId(e.target.value)}
                className="input-field w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">Select a service…</option>
                {eligible.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.serviceTitle || 'Service'} · {b.bookingDate}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center gap-3">
            <StarRating value={rating} onChange={setRating} size="lg" />
            <span className="text-sm text-slate-400">{rating ? `${rating}/5` : 'Tap to rate'}</span>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Your review
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              placeholder="How was the service? What went well?"
              className="input-field w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              Photos <span className="font-normal text-slate-400">(optional)</span>
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                addImages(e.target.files)
                e.target.value = ''
              }}
            />
            <div className="flex flex-wrap items-center gap-3">
              {attachments.map((item, index) => (
                <div
                  key={index}
                  className="group relative h-20 w-20 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  <img
                    src={isUrl(item) ? item : item.preview}
                    alt="Review"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeAttachment(item)}
                    className="absolute right-1 top-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/60 text-white hover:bg-rose-600"
                    aria-label="Remove image"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              {attachments.length < MAX_IMAGES && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex h-20 w-20 items-center justify-center rounded-xl border-2 border-dashed border-slate-200 text-slate-400 transition hover:border-brand-400 hover:text-brand-500 dark:border-slate-700"
                >
                  <ImagePlus className="h-6 w-6" />
                </button>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              onClick={isEditing ? handleSaveEdit : handleSubmit}
              loading={isBusy}
              leftIcon={<Star className="h-4 w-4" />}
            >
              {isEditing ? 'Save changes' : 'Publish review'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Given reviews */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
          Reviews you&apos;ve given
        </h2>
        {reviews.length === 0 ? (
          <Card className="p-6">
            <EmptyState
              icon={Star}
              title="No reviews yet"
              description="When you rate a completed service, it will appear here."
            />
          </Card>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                canManage={review.customerId === uid || review.authorId === uid}
                onEdit={startEdit}
                onDelete={setDeleting}
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmationModal
        open={Boolean(deleting)}
        title="Delete this review?"
        description="This cannot be undone."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}

export default CustomerReviewsPage
