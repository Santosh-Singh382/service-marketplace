// LoadingCard — skeleton placeholder shown while services load.

const LoadingCard = () => (
  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
    <div className="aspect-[4/3] animate-pulse bg-slate-100 dark:bg-slate-800" />
    <div className="space-y-3 p-4">
      <div className="h-4 w-3/4 animate-pulse rounded-md bg-slate-100 dark:bg-slate-800" />
      <div className="h-3 w-1/2 animate-pulse rounded-md bg-slate-100 dark:bg-slate-800" />
      <div className="flex items-center justify-between pt-2">
        <div className="h-3 w-1/3 animate-pulse rounded-md bg-slate-100 dark:bg-slate-800" />
        <div className="h-5 w-16 animate-pulse rounded-md bg-slate-100 dark:bg-slate-800" />
      </div>
    </div>
  </div>
)

export default LoadingCard
