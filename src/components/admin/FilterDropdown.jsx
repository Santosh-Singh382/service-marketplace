// FilterDropdown — labelled select used for filtering admin tables.
// Renders a styled native select (accessible + keyboard friendly).

import { ChevronDown } from 'lucide-react'
import { cn } from '../../utils'

/**
 * @param {{
 *   label?: string,
 *   options: { value: string, label: string }[],
 *   value: string,
 *   onChange: (value: string) => void,
 *   className?: string,
 *   icon?: React.ReactNode,
 * }} props
 */
const FilterDropdown = ({ label, options = [], value, onChange, className = '', icon }) => {
  return (
    <div className={cn('relative', className)}>
      {label && (
        <label className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            {icon}
          </span>
        )}
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn('input-field appearance-none pr-9', icon && 'pl-10')}
          aria-label={label}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute inset-y-0 right-3 my-auto h-4 w-4 text-slate-400" />
      </div>
    </div>
  )
}

export default FilterDropdown
