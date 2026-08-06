// Button — wraps the project's button variants with loading + icon support.

import { cn } from '../../utils'

const variants = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  danger:
    'btn bg-rose-600 text-white shadow-soft hover:bg-rose-700 focus:ring-4 focus:ring-rose-500/30',
}

const sizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-base',
}

const Button = ({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled,
  fullWidth = false,
  leftIcon,
  rightIcon,
  className = '',
  children,
  ...rest
}) => {
  const classes = cn(
    variants[variant],
    sizes[size],
    fullWidth && 'w-full',
    className
  )

  // When `as` is set (e.g. `as={Link}`) render that component so links like
  // `<Button as={Link} to="/dashboard">` actually navigate.
  if (Component !== 'button') {
    return (
      <Component className={classes} {...rest}>
        {leftIcon && <span className="inline-flex">{leftIcon}</span>}
        {children}
        {rightIcon && <span className="inline-flex">{rightIcon}</span>}
      </Component>
    )
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={classes}
      {...rest}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          <span>Please wait…</span>
        </span>
      ) : (
        <>
          {leftIcon && <span className="inline-flex">{leftIcon}</span>}
          {children}
          {rightIcon && <span className="inline-flex">{rightIcon}</span>}
        </>
      )}
    </button>
  )
}

export default Button
