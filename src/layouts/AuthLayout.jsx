// AuthLayout — split-screen layout for login/register/forgot-password pages.

import { Link } from 'react-router-dom'
import { Sparkles, ShieldCheck, Star, Users } from 'lucide-react'
import ThemeToggle from '../components/layout/ThemeToggle'

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left — marketing/illustration column. Hidden on small screens. */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -left-32 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-24 h-80 w-80 rounded-full bg-pink-400/20 blur-3xl" />

        <Link to="/" className="relative inline-flex items-center gap-2 text-lg font-bold">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 backdrop-blur">
            <Sparkles className="h-5 w-5" />
          </span>
          ServiceHub
        </Link>

        <div className="relative space-y-6">
          <h2 className="text-3xl font-bold leading-tight">
            The marketplace for <br /> trusted local services.
          </h2>
          <p className="max-w-sm text-brand-100">
            From quick fixes to full renovations, get matched with top-rated pros
            in minutes. Real reviews, transparent pricing, zero hassle.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <Users className="h-5 w-5" />
              <p className="mt-2 text-2xl font-bold">10K+</p>
              <p className="text-xs text-brand-100">Active customers</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <Star className="h-5 w-5" />
              <p className="mt-2 text-2xl font-bold">4.9 ★</p>
              <p className="text-xs text-brand-100">Average rating</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <ShieldCheck className="h-5 w-5" />
              <p className="mt-2 text-2xl font-bold">100%</p>
              <p className="text-xs text-brand-100">Verified pros</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <Sparkles className="h-5 w-5" />
              <p className="mt-2 text-2xl font-bold">2 min</p>
              <p className="text-xs text-brand-100">Avg booking time</p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-brand-200">
          © {new Date().getFullYear()} ServiceHub. All rights reserved.
        </p>
      </aside>

      {/* Right — form column */}
      <section className="flex flex-col bg-white dark:bg-slate-950">
        <div className="flex items-center justify-between p-4 sm:p-6">
          <Link to="/" className="inline-flex items-center gap-2 lg:hidden">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="text-base font-bold">ServiceHub</span>
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-4 py-6 sm:px-6">
          <div className="w-full max-w-md">
            {title && (
              <div className="mb-8 text-center">
                <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
                {subtitle && <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
              </div>
            )}
            {children}
          </div>
        </div>
      </section>
    </div>
  )
}

export default AuthLayout
