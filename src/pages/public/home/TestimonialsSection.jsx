// TestimonialsSection — social proof.

import { motion } from 'framer-motion'
import { Star, Quote } from 'lucide-react'
import { testimonials } from '../../../data/homeData'

const TestimonialsSection = () => {
  return (
    <section className="container-app py-20">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold sm:text-4xl">Loved by customers</h2>
        <p className="mt-3 text-slate-500 dark:text-slate-400">
          What our community is saying after getting things done.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {testimonials.map((t, idx) => (
          <motion.figure
            key={t.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ delay: idx * 0.08, duration: 0.4 }}
            className="relative flex h-full flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
          >
            <Quote className="h-7 w-7 text-brand-500" />
            <blockquote className="flex-1 text-sm text-slate-600 dark:text-slate-300">
              "{t.quote}"
            </blockquote>
            <figcaption className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-semibold text-white">
                {t.avatar}
              </div>
              <div>
                <p className="text-sm font-semibold">{t.name}</p>
                <p className="text-xs text-slate-500">{t.role}</p>
              </div>
              <div className="ml-auto flex items-center gap-0.5 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                ))}
              </div>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  )
}

export default TestimonialsSection
