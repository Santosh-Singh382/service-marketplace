// Report service — builds printable report rows from the dashboard snapshot and
// exports them as CSV, Excel (.xlsx) or PDF. Used by the admin dashboard's
// "Export" menu and the Reports panel.

import { jsPDF } from 'jspdf'
import * as XLSX from 'xlsx'
import { BOOKING_STATUS_LABELS } from '../constants'

const currency = (value) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(
    Number(value) || 0
  )

const formatWhen = (value) => {
  if (!value) return '—'
  const date = value?.toDate ? value.toDate() : new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString()
}

/** Build a flat, tabular representation of the snapshot for exports. */
export const buildReport = (snapshot = {}) => {
  const totals = snapshot.totals ?? {}
  const breakdowns = snapshot.breakdowns ?? {}
  const trends = snapshot.trends ?? {}

  const kpiRows = [
    { metric: 'Total users', value: totals.users ?? 0 },
    { metric: 'Active customers', value: totals.customers ?? 0 },
    { metric: 'Providers', value: totals.providers ?? 0 },
    { metric: 'Pending provider approvals', value: totals.pendingProviders ?? 0 },
    { metric: 'Total services', value: totals.services ?? 0 },
    { metric: 'Total bookings', value: totals.bookings ?? 0 },
    { metric: 'Completed bookings', value: totals.completed ?? 0 },
    { metric: 'Pending bookings', value: totals.pendingBookings ?? 0 },
    { metric: 'Total reviews', value: totals.reviews ?? 0 },
    { metric: 'Average rating', value: totals.avgRating ?? 0 },
    { metric: 'Revenue', value: currency(totals.revenue) },
    { metric: 'Conversion rate (%)', value: totals.conversionRate ?? 0 },
    { metric: 'Open support tickets', value: totals.openTickets ?? 0 },
  ]

  return {
    meta: {
      platform: 'ServiceHub',
      generatedAt: formatWhen(snapshot.generatedAt),
      period: `Last 30 days (trends)`,
    },
    kpis: kpiRows,
    bookingsByStatus: Object.values(BOOKING_STATUS_LABELS).map((label) => ({
      status: label,
      count: (breakdowns.bookingsByStatus ?? []).find((d) => d.label === label)?.value ?? 0,
    })),
    servicesByCategory: (breakdowns.servicesByCategory ?? []).map((d) => ({
      category: d.label,
      services: d.value,
    })),
    revenueByCategory: (breakdowns.revenueByCategory ?? []).map((d) => ({
      category: d.label,
      revenue: currency(d.value),
    })),
    topProviders: (breakdowns.topProviders ?? []).map((d) => ({
      provider: d.label,
      bookings: d.value,
    })),
    topServices: (breakdowns.topServices ?? []).map((d) => ({
      service: d.label,
      bookings: d.value,
    })),
    trends: Object.entries(trends).map(([key, value]) => ({
      metric: key,
      changePercent: `${value > 0 ? '+' : ''}${value}%`,
    })),
  }
}

const triggerDownload = (blob, filename) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

const toCsv = (rows) => {
  if (!rows.length) return ''
  const headers = Object.keys(rows[0])
  const escape = (value) => {
    const text = String(value ?? '')
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  return [headers.join(','), ...rows.map((row) => headers.map((h) => escape(row[h])).join(','))].join('\n')
}

/** Export a single section of the report as a CSV file. */
export const exportCsv = (rows, filename = 'report.csv') => {
  const blob = new Blob(['\uFEFF' + toCsv(rows)], { type: 'text/csv;charset=utf-8' })
  triggerDownload(blob, filename)
}

/** Export the full report as a multi-sheet Excel workbook. */
export const exportExcel = (snapshot, filename = 'report.xlsx') => {
  const report = buildReport(snapshot)
  const workbook = XLSX.utils.book_new()
  const sheetName = (name) => name.slice(0, 31)
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(report.kpis), sheetName('KPIs'))
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(report.bookingsByStatus), sheetName('Bookings'))
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(report.servicesByCategory), sheetName('Categories'))
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(report.revenueByCategory), sheetName('Revenue'))
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(report.topProviders), sheetName('Providers'))
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(report.topServices), sheetName('Services'))
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(report.trends), sheetName('Trends'))
  XLSX.writeFile(workbook, filename)
}

/** Render a simple label/value table into the current PDF page. */
const drawTable = (doc, title, rows, startY) => {
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 14
  const colWidth = (pageWidth - margin * 2) / 2
  let y = startY

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.setTextColor(30, 41, 59)
  doc.text(title, margin, y)
  y += 6

  rows.forEach((row) => {
    if (y > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage()
      y = 20
    }
    doc.setFillColor(241, 245, 249)
    doc.rect(margin, y - 4, pageWidth - margin * 2, 7, 'F')
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(100, 116, 139)
    doc.text(String(row.metric ?? row.status ?? row.category ?? row.service ?? ''), margin + 2, y)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(15, 23, 42)
    doc.text(String(row.value ?? row.count ?? row.services ?? row.bookings ?? ''), margin + colWidth, y)
    y += 9
  })
  return y
}

/** Export the full report as a PDF file. */
export const exportPdf = (snapshot, filename = 'report.pdf') => {
  const report = buildReport(snapshot)
  const doc = new jsPDF()

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.setTextColor(79, 70, 229)
  doc.text('ServiceHub Analytics Report', 14, 20)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(100, 116, 139)
  doc.text(`Generated: ${report.meta.generatedAt}`, 14, 27)
  doc.text(report.meta.period, 14, 32)

  let y = 44
  y = drawTable(doc, 'Key performance indicators', report.kpis, y) + 8
  y = drawTable(doc, 'Bookings by status', report.bookingsByStatus, y) + 8
  y = drawTable(doc, 'Top services', report.topServices, y) + 8
  y = drawTable(doc, 'Top providers', report.topProviders, y) + 8
  drawTable(doc, 'Trends vs previous period', report.trends, y)

  doc.save(filename)
}
