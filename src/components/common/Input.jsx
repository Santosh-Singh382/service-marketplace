// Input — label + input + error message, wired up for react-hook-form.

import { forwardRef } from 'react'
import { cn } from '../../utils'

const Input = forwardRef(function Input(
  {
    label,
    error,
    helper,
    type = 'text',
    className = '',
    containerClassName = '',
    leftIcon,
    rightIcon,
    ...rest
  },
  ref
) {
  return (
    <div className={cn('w-full', containerClassName)}>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          type={type}
          className={cn(
            'input-field',
            leftIcon && 'pl-10',
            rightIcon && 'pr-10',
            error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/30',
            className
          )}
          aria-invalid={!!error}
          aria-describedby={error ? `${rest.name}-error` : undefined}
          {...rest}
        />
        {rightIcon && (
          <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400">
            {rightIcon}
          </span>
        )}
      </div>
      {error && (
        <p
          id={`${rest.name}-error`}
          className="mt-1 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      )}
      {!error && helper && <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{helper}</p>}
    </div>
  )
})

export default Input
