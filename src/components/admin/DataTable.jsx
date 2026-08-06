// DataTable — generic, responsive table for admin management pages.
// Handles loading / error / empty states, optional row click, an actions
// column, and simple client-side pagination.

import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react'
import EmptyState from '../EmptyState'
import LoadingSpinner from '../LoadingSpinner'
import { cn } from '../../utils'

/**
 * @param {{
 *   columns: { key: string, header?: React.ReactNode, render?: (row: any) => React.ReactNode, headerClassName?: string, cellClassName?: string }[],
 *   data: any[],
 *   keyField?: string,
 *   loading?: boolean,
 *   error?: { message?: string } | null,
 *   emptyTitle?: string,
 *   emptyDescription?: string,
 *   emptyIcon?: React.ComponentType,
 *   onRowClick?: (row: any) => void,
 *   actions?: (row: any) => React.ReactNode,
 *   pageSize?: number,
 *   minWidth?: string,
 * }} props
 */
const DataTable = ({
  columns = [],
  data = [],
  keyField = 'id',
  loading = false,
  error = null,
  emptyTitle = 'Nothing here yet',
  emptyDescription = 'Items will appear here as they are added.',
  emptyIcon: EmptyIcon = Inbox,
  onRowClick,
  actions,
  pageSize = 10,
  minWidth = 'min-w-[720px]',
}) => {
  const [page, setPage] = useState(1)

  const pageCount = Math.max(1, Math.ceil(data.length / pageSize))
  const current = Math.min(page, pageCount)

  const pageRows = useMemo(() => {
    const start = (current - 1) * pageSize
    return data.slice(start, start + pageSize)
  }, [data, current, pageSize])

  if (loading) return <LoadingSpinner label="Loading data…" />
  if (error) {
    return (
      <EmptyState
        icon={EmptyIcon}
        title="Couldn't load data"
        description={error.message || 'Something went wrong while fetching data.'}
      />
    )
  }
  if (data.length === 0) {
    return <EmptyState icon={EmptyIcon} title={emptyTitle} description={emptyDescription} />
  }

  const from = (current - 1) * pageSize + 1
  const to = Math.min(current * pageSize, data.length)

  return (
    <div>
      <div className="overflow-x-auto">
        <table className={cn('w-full text-left text-sm', minWidth)}>
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-800/40">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn('whitespace-nowrap px-5 py-3', col.headerClassName)}
                >
                  {col.header ?? ''}
                </th>
              ))}
              {actions && <th className="whitespace-nowrap px-5 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {pageRows.map((row) => (
              <tr
                key={row?.[keyField] ?? Math.random()}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  'bg-white dark:bg-slate-900',
                  onRowClick && 'cursor-pointer transition hover:bg-slate-50 dark:hover:bg-slate-800/40'
                )}
              >
                {columns.map((col) => (
                  <td key={col.key} className={cn('px-5 py-3 align-middle', col.cellClassName)}>
                    {col.render ? col.render(row) : (row?.[col.key] ?? '—')}
                  </td>
                ))}
                {actions && (
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap items-center justify-end gap-1">{actions(row)}</div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pageCount > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing <span className="font-semibold text-slate-700 dark:text-slate-200">{from}–{to}</span> of{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-200">{data.length}</span>
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={current === 1}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <span className="px-2 text-xs text-slate-500 dark:text-slate-400">
              {current} / {pageCount}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
              disabled={current === pageCount}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Next page"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataTable
