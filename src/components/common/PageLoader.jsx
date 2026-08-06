// PageLoader — full-screen loader for the initial auth check.

import Spinner from './Spinner'

const PageLoader = ({ label = 'Loading…' }) => (
  <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
    <div className="flex flex-col items-center gap-3">
      <Spinner size="lg" />
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  </div>
)

export default PageLoader
