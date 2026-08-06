// BookingSkeleton — animated placeholder rows shown while bookings load.

const BookingSkeleton = ({ count = 3 }) => {
  return (
    <div className="space-y-3" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800"
        />
      ))}
    </div>
  )
}

export default BookingSkeleton
