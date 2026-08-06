// ReportsPanel — quick access to downloadable analytics reports (CSV, Excel,
// PDF) plus a summary of the latest cached snapshot.

import { FileSpreadsheet, FileText, RefreshCcw } from 'lucide-react'
import { buildReport, exportCsv, exportExcel, exportPdf } from '../../services/reportService'
import { formatCurrency } from '../../utils'

const REPORTS = [
  {
    id: 'kpis',
    title: 'KPI summary',
    description: 'Core platform metrics on a single sheet.',
    format: 'CSV',
    icon: FileSpreadsheet,
    run: (snapshot) => exportCsv(buildReport(snapshot).kpis, 'servicehub-kpis.csv'),
  },
  {
    id: 'excel',
    title: 'Full workbook',
    description: 'Every breakdown in a multi-sheet Excel file.',
    format: 'XLSX',
    icon: FileSpreadsheet,
    run: (snapshot) => exportExcel(snapshot, 'servicehub-report.xlsx'),
  },
  {
    id: 'pdf',
    title: 'Print report',
    description: 'Formatted PDF summary for stakeholders.',
    format: 'PDF',
    icon: FileText,
    run: (snapshot) => exportPdf(snapshot, 'servicehub-report.pdf'),
  },
]

const ReportsPanel = ({ snapshot, loading = false }) => {
  const totals = snapshot?.totals ?? {}

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((report) => (
          <button
            key={report.id}
            type="button"
            disabled={!snapshot || loading}
            onClick={() => report.run(snapshot)}
            className="group flex flex-col items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:border-brand-300 hover:shadow-soft disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-700"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition group-hover:bg-brand-50 group-hover:text-brand-600 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-brand-900/40 dark:group-hover:text-brand-300">
              <report.icon className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-slate-900 dark:text-white">{report.title}</span>
              <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{report.description}</span>
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              {report.format}
            </span>
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <RefreshCcw className="h-3.5 w-3.5" />
            Latest cached snapshot
          </div>
          <span className="text-xs text-slate-400 dark:text-slate-500">auto-refreshes every 30s</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-400">Bookings</p>
            <p className="font-semibold text-slate-900 dark:text-white">{totals.bookings ?? 0}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Completed</p>
            <p className="font-semibold text-slate-900 dark:text-white">{totals.completed ?? 0}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Revenue</p>
            <p className="font-semibold text-slate-900 dark:text-white">{formatCurrency(totals.revenue)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Avg rating</p>
            <p className="font-semibold text-slate-900 dark:text-white">{totals.avgRating ?? 0}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReportsPanel
