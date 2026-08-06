// ProviderReviewsPage — provider-facing reviews hub: rating analytics and the
// ability to reply to every review left on their services.

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Star } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/common/Card'
import EmptyState from '../../components/EmptyState'
import LoadingSpinner from '../../components/LoadingSpinner'
import ReviewCard from '../../components/reviews/ReviewCard'
import ReviewReply from '../../components/reviews/ReviewReply'
import RatingAnalytics from '../../components/reviews/RatingAnalytics'
import { getReviewsForProvider, replyToReview } from '../../services/reviewService'

const ProviderReviewsPage = () => {
  const { profile } = useAuth()
  const uid = profile?.id
  const [reviews, setReviews] = useState(null)

  const loadReviews = () => {
    getReviewsForProvider(uid)
      .then(setReviews)
      .catch((error) => {
        console.error('Failed to load provider reviews:', error)
        setReviews([])
      })
  }

  useEffect(() => {
    loadReviews()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid])

  const handleReply = async (review, text) => {
    try {
      await replyToReview(review.id, {
        text,
        providerId: uid,
        providerName: profile?.name || profile?.businessName || 'Provider',
      })
      toast.success('Reply posted.')
      loadReviews()
    } catch (error) {
      console.error('Failed to post reply:', error)
      toast.error(error?.message || 'Could not post the reply.')
      throw error
    }
  }

  if (reviews === null) return <LoadingSpinner label="Loading reviews…" />

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Reviews &amp; ratings</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          See how customers rate your services and reply to their feedback.
        </p>
      </motion.div>

      <RatingAnalytics reviews={reviews} />

      <div>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
          Customer reviews
        </h2>
        {reviews.length === 0 ? (
          <Card className="p-6">
            <EmptyState
              icon={Star}
              title="No reviews yet"
              description="Reviews from customers appear here once bookings are completed."
            />
          </Card>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review}>
                <ReviewReply
                  review={review}
                  providerName={profile?.name || profile?.businessName || 'Provider'}
                  onReply={(text) => handleReply(review, text)}
                />
              </ReviewCard>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ProviderReviewsPage
