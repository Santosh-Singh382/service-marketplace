// CategoryCard — tappable category tile used to filter the marketplace.

import { motion } from 'framer-motion'
import {
  Brush,
  Camera,
  Fan,
  GraduationCap,
  Hammer,
  PaintRoller,
  Settings,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react'
import { SERVICE_CATEGORY_ICONS } from '../constants'
import { cn } from '../utils'

const iconMap = {
  Sparkles,
  Zap,
  Wrench,
  Hammer,
  Fan,
  Brush,
  PaintRoller,
  GraduationCap,
  Settings,
  Camera,
}

const CategoryCard = ({ category, count = 0, active = false, onClick, index = 0 }) => {
  const Icon = iconMap[SERVICE_CATEGORY_ICONS[category]] ?? Sparkles

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03, duration: 0.3 }}
      className={cn(
        'flex flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center transition',
        active
          ? 'border-brand-500 bg-brand-50 text-brand-700 shadow-soft dark:border-brand-400 dark:bg-brand-900/30 dark:text-brand-200'
          : 'border-slate-200 bg-white text-slate-600 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-brand-700'
      )}
    >
      <span
        className={cn(
          'inline-flex h-11 w-11 items-center justify-center rounded-xl',
          active
            ? 'bg-brand-600 text-white'
            : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300'
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="text-xs font-semibold leading-tight">{category}</span>
      <span className={cn('text-[10px] font-medium', active ? 'text-brand-600 dark:text-brand-300' : 'text-slate-400')}>
        {count} {count === 1 ? 'service' : 'services'}
      </span>
    </motion.button>
  )
}

export default CategoryCard
