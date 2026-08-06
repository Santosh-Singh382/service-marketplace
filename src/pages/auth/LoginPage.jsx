// LoginPage — email + password + Google sign-in.

import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import AuthLayout from '../../layouts/AuthLayout'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import GoogleButton from '../../components/common/GoogleButton'
import { ROLES } from '../../constants'
import useRedirectIfAuthenticated from '../../hooks/useRedirectIfAuthenticated'

const LoginPage = () => {
  useRedirectIfAuthenticated()

  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { email: '', password: '' } })

  const redirectForRole = (role) => {
    const intended = location.state?.from
    if (intended) return navigate(intended, { replace: true })
    if (role === ROLES.ADMIN) return navigate('/admin/dashboard', { replace: true })
    if (role === ROLES.PROVIDER) return navigate('/provider/dashboard', { replace: true })
    return navigate('/customer/dashboard', { replace: true })
  }

  const onSubmit = async ({ email, password }) => {
    setLoading(true)
    try {
      const profile = await login({ email, password })
      toast.success('Welcome back!')
      redirectForRole(profile?.role)
    } catch (error) {
      const message =
        error?.code === 'auth/invalid-credential'
          ? 'Invalid email or password.'
          : error?.code === 'auth/user-not-found'
          ? 'No account found with that email.'
          : error?.message || 'Failed to sign in. Please try again.'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back 👋"
      subtitle="Log in to your ServiceHub account to keep things running."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register('email', {
            required: 'Email is required',
            pattern: { value: /[^@\s]+@[^@\s]+\.[^@\s]+/, message: 'Enter a valid email' },
          })}
        />
        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="••••••••"
          leftIcon={<Lock className="h-4 w-4" />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="pointer-events-auto text-slate-400 hover:text-slate-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
          error={errors.password?.message}
          {...register('password', {
            required: 'Password is required',
            minLength: { value: 6, message: 'At least 6 characters' },
          })}
        />

        <div className="flex items-center justify-between text-xs">
          <label className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <input type="checkbox" className="rounded border-slate-300" /> Remember me
          </label>
          <Link
            to="/forgot-password"
            className="font-semibold text-brand-600 hover:underline dark:text-brand-300"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" fullWidth loading={loading} leftIcon={<LogIn className="h-4 w-4" />}>
          Sign in
        </Button>

        <div className="relative my-3 flex items-center text-xs text-slate-400">
          <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
          <span className="px-3">OR</span>
          <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
        </div>

        <GoogleButton label="Continue with Google" />

        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
          New to ServiceHub?{' '}
          <Link
            to="/register"
            className="font-semibold text-brand-600 hover:underline dark:text-brand-300"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}

export default LoginPage
