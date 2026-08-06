// FavoritesProvidersPage (customer) — providers the customer follows, with
// one-tap unfollow and message actions. Uses a realtime subscription so the
// list updates instantly.

import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, MessagesSquare, Star, X } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import LoadingSpinner from '../../components/LoadingSpinner'
import EmptyState from '../../components/EmptyState'
import {
  listenFavoriteProviders,
  removeFavoriteProvider,
} from '../../services/favoriteProviderService'
import { createConversation } from '../../services/chatService'

const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

const FavoritesProvidersPage = () => {
  const { profile } = useAuth()
  const { t } = useTranslation()
  const uid = profile?.id
  const navigate = useNavigate()
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!uid) {
      setLoading(false)
      return undefined
    }
    return listenFavoriteProviders(uid, (list) => {
      setFavorites(list)
      setLoading(false)
    })
  }, [uid])

  const handleRemove = async (providerId, name) => {
    try {
      await removeFavoriteProvider({ customerId: uid, providerId })
      toast.success(t('favoriteProviders.removedToast', { name: name || t('favoriteProviders.provider') }))
    } catch {
      toast.error(t('favoriteProviders.removeFailed'))
    }
  }

  const handleMessage = async (providerId) => {
    try {
      const conversation = await createConversation({ customerId: uid, providerId })
      navigate('/customer/chat', {
        state: { openConversation: conversation.id },
        replace: false,
      })
    } catch {
      toast.error(t('favoriteProviders.chatFailed'))
    }
  }

  if (loading) return <LoadingSpinner label={t('favoriteProviders.loading')} />

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
            <Heart className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              {t('favoriteProviders.title')}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t('favoriteProviders.subtitle2')}
            </p>
          </div>
        </div>
      </motion.div>

      {favorites.length === 0 ? (
        <EmptyState
          icon={Heart}
          title={t('favoriteProviders.empty')}
          description={t('favoriteProviders.emptyDesc2')}
          action={
            <Link to="/services" className="btn-primary">
              {t('nav.browse')}
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {favorites.map((favorite) => (
            <Card key={favorite.favoriteId} className="p-5">
              <div className="flex items-start gap-3">
                {favorite.photoURL ? (
                  <img
                    src={favorite.photoURL}
                    alt={favorite.name}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
                    {initials(favorite.businessName || favorite.name)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-slate-900 dark:text-white">
                    {favorite.businessName || favorite.name || t('favoriteProviders.provider')}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {favorite.category || t('favoriteProviders.serviceProvider')}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                    <Star className="h-3 w-3" />
                    {(Number(favorite.rating) || 0).toFixed(1)} ·{' '}
                    {favorite.experience ? `${favorite.experience} exp.` : t('common.verified')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(favorite.providerId, favorite.businessName)}
                  aria-label="Remove from favorites"
                  className="rounded-full p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  fullWidth
                  onClick={() => handleMessage(favorite.providerId)}
                  leftIcon={<MessagesSquare className="h-3.5 w-3.5" />}
                >
                  {t('favoriteProviders.message')}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default FavoritesProvidersPage
