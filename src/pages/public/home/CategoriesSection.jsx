// CategoriesSection — grid of service categories with hover animation.

import { motion } from 'framer-motion'
import { categories } from '../../../data/homeData'

const CategoriesSection = () => {
  return (
    <section className="container-app py-20" id="categories">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-bold sm:text-4xl">Browse by category</h2>
        <p className="mt-3 text-slate-500 dark:text-slate-400">
          Pick a category and discover the top-rated pros in your area.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {categories.map((cat, idx) => (
          <motion.button
            key={cat.name}
            type="button"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ delay: idx * 0.04, duration: 0.4 }}
            whileHover={{ y: -4 }}
            className="group flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-soft transition hover:border-brand-200 hover:shadow-glow dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700"
          >
            <span className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${cat.color} text-white shadow-soft`}>
              <cat.icon className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold">{cat.name}</span>
          </motion.button>
        ))}
      </div>
    </section>
  )
}

export default CategoriesSection
