// ActionCard — "Admin actions" panel used on admin detail screens. Renders a
// set of inline buttons for operations like approve, block and delete.

import Card, { CardHeader, CardTitle } from '../common/Card'
import { cn } from '../../utils'

const TONES = {
  emerald:
    'text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-900/20',
  amber: 'text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-900/20',
  rose: 'text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-900/20',
  slate: 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
}

/**
 * @param {{
 *   title: string,
 *   description?: string,
 *   icon?: React.ReactNode,
 *   actions?: {
 *     label: string,
 *     icon?: React.ComponentType,
 *     tone?: keyof typeof TONES,
 *     onClick?: () => void,
 *     disabled?: boolean,
 *     loading?: boolean,
 *   }[],
 *   className?: string,
 * }} props
 */
const ActionCard = ({
  title,
  description,
  icon,
  actions = [],
  className = '',
}) => {
  return (
    <Card className={`h-auto min-h-fit overflow-visible p-6 ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {icon && <span className="text-slate-400">{icon}</span>}
          {title}
        </CardTitle>
      </CardHeader>
      {description && (
        <p className="mt-0 text-sm text-slate-500 dark:text-slate-400">{description}</p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {actions.map((action) => {
          const Icon = action.icon
          return (
            <button
              key={action.label}
              type="button"
              onClick={action.onClick}
              disabled={action.disabled || action.loading}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
                TONES[action.tone] ?? TONES.slate
              )}
            >
              {action.loading ? (
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                Icon && <Icon className="h-3.5 w-3.5" />
              )}
              {action.label}
            </button>
          )
        })}
      </div>
    </Card>
  )
}

export default ActionCard
