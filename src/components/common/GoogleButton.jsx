// GoogleButton — branded button that triggers Google sign-in.

import { useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { ROLES } from '../../constants'

/** Inline Google "G" mark — keeps the button self-contained without external assets. */
const GoogleMark = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 48 48"
    className="h-5 w-5"
  >
    <path
      fill="#FFC107"
      d="M43.611 20.083H42V20H24v8h11.303C33.973 32.91 29.418 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
    />
    <path
      fill="#FF3D00"
      d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
    />
    <path
      fill="#4CAF50"
      d="M24 44c5.166 0 9.86-1.977 13.409-5.197l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.392 0-9.93-3.067-11.282-7.945l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
    />
    <path
      fill="#1976D2"
      d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.565l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
    />
  </svg>
)

const GoogleButton = ({ label = 'Continue with Google' }) => {
  const { loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [loading, setLoading] = useState(false)

  const redirectAfterLogin = (role) => {
    const intended = location.state?.from
    if (intended) return navigate(intended, { replace: true })
    if (role === ROLES.ADMIN) return navigate('/admin/dashboard', { replace: true })
    if (role === ROLES.PROVIDER) return navigate('/provider/dashboard', { replace: true })
    return navigate('/customer/dashboard', { replace: true })
  }

  const handleClick = async () => {
    setLoading(true)
    try {
      const profile = await loginWithGoogle()
      toast.success(`Welcome${profile?.name ? `, ${profile.name}` : ''}!`)
      redirectAfterLogin(profile?.role)
    } catch (error) {
      console.error(error)
      toast.error(error?.message || 'Google sign-in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
    >
      <GoogleMark />
      <span>{loading ? 'Signing in…' : label}</span>
    </button>
  )
}

export default GoogleButton
