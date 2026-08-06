// ForgotPasswordPage — sends a password-reset email.

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Mail, ArrowLeft, Send } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import AuthLayout from '../../layouts/AuthLayout'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'

const ForgotPasswordPage = () => {
  const { resetPassword } = useAuth()
  const [loading, setLoading] = useState(false)
  const [sentTo, setSentTo] = useState(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { email: '' } })

  const onSubmit = async ({ email }) => {
    setLoading(true)
    try {
      await resetPassword(email)
      setSentTo(email)
      toast.success('Password reset email sent.')
    } catch (error) {
      const message =
        error?.code === 'auth/user-not-found'
          ? 'No account found with that email.'
          : error?.code === 'auth/invalid-email'
          ? 'Please enter a valid email.'
          : error?.message || 'Failed to send reset email.'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter the email tied to your account and we'll send a reset link."
    >
      {sentTo ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-800/50 dark:bg-emerald-900/20">
          <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">
            Check your inbox
          </p>
          <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
            We sent a password reset link to <strong>{sentTo}</strong>. The link
            expires in 1 hour.
          </p>
          <Link
            to="/login"
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300"
          >
            <ArrowLeft className="h-4 w-4" /> Back to sign in
          </Link>
        </div>
      ) : (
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
          <Button type="submit" fullWidth loading={loading} leftIcon={<Send className="h-4 w-4" />}>
            Send reset link
          </Button>
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" /> Back to sign in
          </Link>
        </form>
      )}
    </AuthLayout>
  )
}

export default ForgotPasswordPage
