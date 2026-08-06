// RegisterPage — email/password registration with role choice + Google sign-up.

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Mail, Lock, User as UserIcon, Eye, EyeOff, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import AuthLayout from '../../layouts/AuthLayout'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'
import GoogleButton from '../../components/common/GoogleButton'
import { ROLE_OPTIONS, ROLES } from '../../constants'
import { cn } from '../../utils'
import useRedirectIfAuthenticated from '../../hooks/useRedirectIfAuthenticated'

const RegisterPage = () => {
  useRedirectIfAuthenticated()

  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: { name: '', email: '', password: '', role: ROLES.CUSTOMER },
  })

  const selectedRole = watch('role')

  const onSubmit = async ({ name, email, password, role }) => {
    setLoading(true)
    try {
      await registerUser({ name, email, password, role })
      toast.success('Account created — welcome aboard!')
      navigate(
        role === ROLES.PROVIDER ? '/provider/dashboard' : '/customer/dashboard',
        { replace: true }
      )
    } catch (error) {
      const message =
        error?.code === 'auth/email-already-in-use'
          ? 'An account with this email already exists.'
          : error?.code === 'auth/weak-password'
          ? 'Password is too weak. Use 6+ characters.'
          : error?.message || 'Failed to create account. Please try again.'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join ServiceHub as a customer or service provider."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Jane Doe"
          leftIcon={<UserIcon className="h-4 w-4" />}
          error={errors.name?.message}
          {...register('name', {
            required: 'Name is required',
            minLength: { value: 2, message: 'Name is too short' },
          })}
        />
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
          autoComplete="new-password"
          placeholder="At least 6 characters"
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

        <div>
          <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">I want to…</p>
          <div className="grid grid-cols-2 gap-2">
            {ROLE_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.value}
                onClick={() => setValue('role', opt.value, { shouldValidate: true })}
                className={cn(
                  'rounded-xl border px-3 py-2.5 text-sm font-medium transition',
                  selectedRole === opt.value
                    ? 'border-brand-500 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-900/30 dark:text-brand-200'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          {errors.role && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.role.message}</p>
          )}
        </div>

        <Button
          type="submit"
          fullWidth
          loading={loading}
          leftIcon={<UserPlus className="h-4 w-4" />}
        >
          Create account
        </Button>

        <div className="relative my-3 flex items-center text-xs text-slate-400">
          <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
          <span className="px-3">OR</span>
          <div className="flex-1 border-t border-slate-200 dark:border-slate-800" />
        </div>

        <GoogleButton label="Sign up with Google" />

        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-brand-600 hover:underline dark:text-brand-300"
          >
            Sign in instead
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}

export default RegisterPage
