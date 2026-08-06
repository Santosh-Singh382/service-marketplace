// LoadingSpinner — centered loading block for pages and panels.

import Spinner from './common/Spinner'
import { cn } from '../utils'

const LoadingSpinner = ({ label = 'Loading…', size = 'md', className = '' }) => {
  return (
    <div className={cn('flex w-full items-center justify-center py-16', className)}>
      <Spinner size={size} label={label} />
    </div>
  )
}

export default LoadingSpinner
