// SaveButton — heart toggle that saves/unsaves a service to the customer's
// `savedServices` list. Guests are redirected to login.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { updateUserProfile } from '../services/userService'
import { cn } from '../utils'

const SaveButton = ({ serviceId, className = '', showLabel = false }) => {
  const { user, profile, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)

  const saved = Array.isArray(profile?.savedServices) && profile.savedServices.includes(serviceId)

  const handleToggle = async (e) => {
    e.preventDefault()
    e.stopPropagation()

    if (!user) {
      navigate('/login')
      return
    }
    if (saving) return

    setSaving(true)
    const current = Array.isArray(profile?.savedServices) ? profile.savedServices : []
    const next = saved ? current.filter((id) => id !== serviceId) : [...current, serviceId]
    try {
      await updateUserProfile(user.uid, { savedServices: next })
      await refreshProfile()
    } catch {
      // Fail silently — the heart just won't persist.
    } finally {
      setSaving(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={saved ? 'Remove from saved services' : 'Save service'}
      aria-pressed={saved}
      disabled={saving}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-full transition disabled:opacity-60',
        showLabel
          ? 'border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
          : 'h-8 w-8 bg-white/90 shadow-sm backdrop-blur hover:bg-white dark:bg-slate-900/80 dark:hover:bg-slate-800',
        className
      )}
    >
      <Heart
        className={cn(
          'h-4 w-4',
          saved ? 'fill-rose-500 text-rose-500' : 'text-slate-500 dark:text-slate-300'
        )}
      />
      {showLabel && <span>{saved ? 'Saved' : 'Save'}</span>}
    </button>
  )
}

export default SaveButton
