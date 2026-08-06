// EmptyState — friendly placeholder for lists that have no data yet.

import { cn } from '../utils'

const EmptyState = ({ icon: Icon, title, description, action, className = '' }) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-200 px-6 py-12 text-center dark:border-slate-700',
        className
      )}
    >
      {Icon && (
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
          <Icon className="h-6 w-6" />
        </span>
      )}
      <div>
        <p className="font-semibold text-slate-900 dark:text-white">{title}</p>
        {description && (
          <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}

export default EmptyState
