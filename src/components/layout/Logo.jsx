// Logo — inline SVG mark + wordmark. No external image asset needed.

import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { cn } from '../../utils'

const Logo = ({ className = '', to = '/' }) => {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex items-center gap-2 text-base font-bold tracking-tight text-slate-900 transition hover:text-brand-600 dark:text-white dark:hover:text-brand-300',
        className
      )}
    >
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-glow">
        <Sparkles className="h-5 w-5" />
      </span>
      <span>
        Service<span className="text-brand-600 dark:text-brand-400">Hub</span>
      </span>
    </Link>
  )
}

export default Logo
