// Card — generic surface used for dashboard tiles and content sections.

import { cn } from '../../utils'

const Card = ({ as: Component = 'div', className = '', children, ...rest }) => {
  return (
    <Component className={cn('card', className)} {...rest}>
      {children}
    </Component>
  )
}

export const CardHeader = ({ className = '', children, ...rest }) => (
  <div className={cn('mb-4 flex items-start justify-between gap-3', className)} {...rest}>
    {children}
  </div>
)

export const CardTitle = ({ className = '', children }) => (
  <h3 className={cn('text-base font-semibold text-slate-900 dark:text-white', className)}>
    {children}
  </h3>
)

export const CardDescription = ({ className = '', children }) => (
  <p className={cn('text-sm text-slate-500 dark:text-slate-400', className)}>{children}</p>
)

export default Card
