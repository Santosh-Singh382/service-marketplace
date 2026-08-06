// ExportMenu — dropdown that downloads the current analytics snapshot as
// CSV, Excel or PDF via the report service.

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Download, FileSpreadsheet, FileText } from 'lucide-react'
import { buildReport, exportCsv, exportExcel, exportPdf } from '../../services/reportService'

const ExportMenu = ({ snapshot, disabled = false }) => {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  const canExport = !!snapshot && !disabled

  const actions = [
    {
      label: 'CSV · KPIs',
      description: 'Key numbers as a spreadsheet',
      icon: FileSpreadsheet,
      run: () => {
        exportCsv(buildReport(snapshot).kpis, 'servicehub-kpis.csv')
      },
    },
    {
      label: 'Excel · Full report',
      description: 'Multi-sheet workbook',
      icon: FileSpreadsheet,
      run: () => exportExcel(snapshot, 'servicehub-report.xlsx'),
    },
    {
      label: 'PDF · Full report',
      description: 'Print-ready summary',
      icon: FileText,
      run: () => exportPdf(snapshot, 'servicehub-report.pdf'),
    },
  ]

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        disabled={!canExport}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <Download className="h-4 w-4" />
        Export
        <ChevronDown className={open ? 'h-4 w-4 rotate-180 transition' : 'h-4 w-4 transition'} />
      </button>

      <AnimatePresence>
        {open && canExport && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 z-40 mt-2 w-64 max-w-[calc(100vw-2rem)] origin-top-right overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-72 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Export analytics</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Download the latest snapshot.</p>
            </div>
            <div className="p-2">
              {actions.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => {
                    action.run()
                    setOpen(false)
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                    <action.icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-slate-800 dark:text-slate-100">{action.label}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{action.description}</span>
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ExportMenu
