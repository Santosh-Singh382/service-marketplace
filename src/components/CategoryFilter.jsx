// CategoryFilter — horizontal chip row for filtering the marketplace by category.

import { motion } from 'framer-motion'
import { cn } from '../utils'

const CategoryFilter = ({ categories = [], selected = 'All', onChange }) => {
  const options = ['All', ...categories]

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {options.map((category) => {
        const active = selected === category
        return (
          <motion.button
            key={category}
            type="button"
            onClick={() => onChange(category)}
            whileTap={{ scale: 0.96 }}
            className={cn(
              'shrink-0 rounded-full px-4 py-2 text-sm font-medium transition',
              active
                ? 'bg-brand-600 text-white shadow-soft'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800'
            )}
          >
            {category}
          </motion.button>
        )
      })}
    </div>
  )
}

export default CategoryFilter
