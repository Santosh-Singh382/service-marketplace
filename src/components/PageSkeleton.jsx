// PageSkeleton — lightweight shimmer placeholder shown inside the layout
// while a lazy route chunk loads. Keeps the navbar/sidebar visible so
// navigation feels instant.

const Row = ({ className = '' }) => (
  <div
    className={`animate-pulse rounded-lg bg-slate-200/70 dark:bg-slate-800/70 ${className}`}
  />
)

const PageSkeleton = () => {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <div className="flex items-center gap-3">
        <div className="h-12 w-12 animate-pulse rounded-2xl bg-slate-200/70 dark:bg-slate-800/70" />
        <div className="flex-1 space-y-2">
          <Row className="h-6 w-1/3" />
          <Row className="h-3 w-1/2" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-28 animate-pulse rounded-2xl bg-slate-200/60 dark:bg-slate-800/60" />
        <div className="hidden h-28 animate-pulse rounded-2xl bg-slate-200/60 sm:block dark:bg-slate-800/60" />
        <div className="hidden h-28 animate-pulse rounded-2xl bg-slate-200/60 md:block dark:bg-slate-800/60" />
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-slate-200/50 dark:bg-slate-800/50" />
    </div>
  )
}

export default PageSkeleton
