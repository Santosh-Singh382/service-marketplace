// HeroSection — top of the home page with a headline, search, and illustration.

import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, ShieldCheck, Star, ArrowRight, Sparkles } from 'lucide-react'
import Button from '../../../components/common/Button'

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-brand-50 via-white to-white dark:from-slate-900 dark:via-slate-950 dark:to-slate-950" />
      <div className="absolute -left-24 top-10 -z-10 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-900/30" />
      <div className="absolute -right-24 bottom-10 -z-10 h-72 w-72 rounded-full bg-pink-200/40 blur-3xl dark:bg-pink-900/20" />

      <div className="container-app grid gap-12 py-20 md:grid-cols-2 md:items-center md:py-28">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-3 py-1 text-xs font-semibold text-brand-700 backdrop-blur dark:border-brand-800/60 dark:bg-slate-900/60 dark:text-brand-200"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Trusted by 10,000+ happy customers
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05, duration: 0.5 }}
            className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl"
          >
            Find trusted <span className="text-brand-600 dark:text-brand-400">local pros</span>
            <br /> for every job.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="mt-4 max-w-lg text-base text-slate-600 dark:text-slate-300 sm:text-lg"
          >
            From one-time cleanings to weekend renovations, ServiceHub matches you
            with vetted, top-rated professionals in minutes.
          </motion.p>

          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            onSubmit={(e) => e.preventDefault()}
            className="mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-soft dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="flex h-10 w-10 items-center justify-center text-slate-400">
              <Search className="h-5 w-5" />
            </span>
            <input
              type="text"
              placeholder="What do you need help with?"
              className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
            <Button type="submit" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Find pros
            </Button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500 dark:text-slate-400"
          >
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> Background checked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Star className="h-4 w-4 text-amber-500" /> 4.9 average rating
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-brand-500" /> Free to browse
            </span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="relative"
        >
          <div className="relative mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700" />
              <div>
                <p className="text-sm font-semibold">Maria Santos</p>
                <p className="text-xs text-slate-500">Cleaning Specialist · 4.9 ★</p>
              </div>
              <span className="ml-auto rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                Available
              </span>
            </div>
            <div className="mt-5 space-y-3">
              <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50">
                <p className="font-semibold text-slate-700 dark:text-slate-200">Today's task</p>
                <p className="text-slate-500">Deep clean · 3 bed apartment</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50">
                <p className="font-semibold text-slate-700 dark:text-slate-200">Upcoming</p>
                <p className="text-slate-500">Sat, 9:00 AM — window cleaning</p>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between rounded-xl bg-brand-50 p-3 dark:bg-brand-900/30">
              <p className="text-xs font-semibold text-brand-700 dark:text-brand-200">
                Earn this month
              </p>
              <p className="text-base font-bold text-brand-700 dark:text-brand-200">$2,140</p>
            </div>
          </div>

          <motion.div
            initial={{ y: 0 }}
            animate={{ y: [-6, 6, -6] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -right-4 top-6 hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-soft sm:block dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center gap-2 text-xs">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span className="font-semibold">Verified Pro</span>
            </div>
          </motion.div>
          <motion.div
            initial={{ y: 0 }}
            animate={{ y: [6, -6, 6] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -left-6 bottom-6 hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-soft sm:block dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center gap-2 text-xs">
              <Star className="h-4 w-4 text-amber-500" />
              <span className="font-semibold">128 reviews</span>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <div className="container-app pb-8">
        <Button variant="ghost" size="sm" as={Link} to="/register" rightIcon={<ArrowRight className="h-4 w-4" />}>
          Join as a provider
        </Button>
      </div>
    </section>
  )
}

export default HeroSection
