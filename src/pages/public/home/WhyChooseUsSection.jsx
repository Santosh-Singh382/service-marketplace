// WhyChooseUsSection — value-props grid with custom icons.

import { motion } from 'framer-motion'
import { ShieldCheck, BadgeCheck, MessageCircle, BadgeDollarSign } from 'lucide-react'

const iconMap = {
  ShieldCheck,
  BadgeCheck,
  MessageCircle,
  BadgeDollarSign,
}

const WhyChooseUsSection = ({ items }) => {
  return (
    <section className="container-app py-20">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold sm:text-4xl">Why choose ServiceHub</h2>
        <p className="mt-3 text-slate-500 dark:text-slate-400">
          Built to make hiring a pro simple, safe, and stress-free.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {items.map((item, idx) => {
          const Icon = iconMap[item.icon] || ShieldCheck
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: idx * 0.05, duration: 0.4 }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                {item.description}
              </p>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}

export default WhyChooseUsSection
