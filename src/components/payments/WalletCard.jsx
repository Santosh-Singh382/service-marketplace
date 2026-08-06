// WalletCard — gradient balance hero used on wallet and earnings screens.

import { Wallet } from 'lucide-react'
import { cn, formatCurrency, formatDate } from '../../utils'

const ACCENTS = {
  indigo: 'from-indigo-600 to-violet-800 shadow-glow text-indigo-200',
  emerald: 'from-emerald-600 to-teal-800 shadow-[0_10px_30px_-5px_rgba(16,185,129,0.35)] text-emerald-200',
  brand: 'from-brand-600 to-brand-800 shadow-glow text-brand-200',
}

/**
 * @param {{
 *   balance?: number,
 *   currency?: string,
 *   updatedAt?: any,
 *   loading?: boolean,
 *   subtitle?: string,
 *   accent?: keyof typeof ACCENTS,
 *   actions?: React.ReactNode,
 *   className?: string,
 * }} props
 */
const WalletCard = ({
  balance = 0,
  currency = 'USD',
  updatedAt,
  loading = false,
  subtitle = 'Available balance',
  accent = 'indigo',
  actions,
  className = '',
}) => {
  return (
    <div
      className={cn(
        'rounded-3xl bg-gradient-to-br p-6 text-white sm:p-8',
        ACCENTS[accent] ?? ACCENTS.indigo,
        className
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm">
            <Wallet className="h-4 w-4 shrink-0" /> {subtitle}
          </p>
          {loading ? (
            <div className="mt-2 h-10 w-40 animate-pulse rounded-lg bg-white/20" />
          ) : (
            <p className="mt-2 text-4xl font-bold tracking-tight text-white">
              {formatCurrency(balance)}
            </p>
          )}
          <p className="mt-2 text-xs opacity-80">
            {currency} wallet{updatedAt ? ` · updated ${formatDate(updatedAt)}` : ''}
          </p>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}

export default WalletCard
