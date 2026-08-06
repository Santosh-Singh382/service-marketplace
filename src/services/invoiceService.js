// Invoice service — generates and reads invoice documents in the `invoices`
// collection, and renders them to a downloadable PDF via jsPDF.
//
// An invoice is created once a payment settles. The document carries every
// field the customer needs to print or share, so the PDF generator and the
// on-screen preview (InvoicePreview) both render from the same record.

import { addDoc, collection, doc, getDoc, getDocs, query, serverTimestamp, where } from 'firebase/firestore'
import { jsPDF } from 'jspdf'
import { db } from '../firebase/firebase.config'
import { COLLECTIONS } from '../constants'
import { formatCurrency, formatDate, sortByField } from '../utils'

const invoicesRef = collection(db, COLLECTIONS.INVOICES)

const mapDoc = (d) => ({ id: d.id, ...d.data() })

const pad4 = (n) => String(n).padStart(4, '0')

/** Unique, human-friendly invoice number, e.g. INV-20260806-0017. */
const generateInvoiceNumber = () => {
  const now = new Date()
  const ymd =
    `${now.getFullYear()}` +
    `${String(now.getMonth() + 1).padStart(2, '0')}` +
    `${String(now.getDate()).padStart(2, '0')}`
  return `INV-${ymd}-${pad4(Math.floor(Math.random() * 9000) + 1000)}`
}

/**
 * Create an invoice document for a settled payment.
 * @param {{
 *   paymentId: string,
 *   bookingId?: string,
 *   customerId: string,
 *   customerName?: string,
 *   providerId?: string,
 *   providerName?: string,
 *   serviceTitle?: string,
 *   bookingDate?: string,
 *   paymentDate?: any,
 *   amount?: number,
 *   discount?: number,
 *   finalAmount?: number,
 *   paymentMethod?: string,
 *   paymentStatus?: string,
 * }} data
 * @returns {Promise<{ id: string, invoiceNumber: string }>}
 */
export const createInvoice = async (data) => {
  if (!data.paymentId) throw new Error('A payment is required to create an invoice.')
  if (!data.customerId) throw new Error('A customer is required to create an invoice.')
  const invoiceNumber = generateInvoiceNumber()
  const docRef = await addDoc(invoicesRef, {
    invoiceNumber,
    paymentId: data.paymentId,
    bookingId: data.bookingId ?? null,
    customerId: data.customerId,
    customerName: data.customerName ?? '',
    providerId: data.providerId ?? null,
    providerName: data.providerName ?? '',
    serviceTitle: data.serviceTitle ?? '',
    bookingDate: data.bookingDate ?? null,
    paymentDate: data.paymentDate ?? serverTimestamp(),
    amount: Number(data.amount) || 0,
    discount: Number(data.discount) || 0,
    finalAmount: Number(data.finalAmount) || 0,
    paymentMethod: data.paymentMethod ?? '',
    paymentStatus: data.paymentStatus ?? '',
    createdAt: serverTimestamp(),
  })
  return { id: docRef.id, invoiceNumber }
}

/** Fetch a single invoice by document id. */
export const getInvoiceById = async (id) => {
  if (!id) return null
  const snapshot = await getDoc(doc(invoicesRef, id))
  return snapshot.exists() ? mapDoc(snapshot) : null
}

/** Fetch the invoice attached to a payment, if one exists. */
export const getInvoiceByPaymentId = async (paymentId) => {
  if (!paymentId) return null
  const q = query(invoicesRef, where('paymentId', '==', paymentId))
  const snapshot = await getDocs(q)
  return snapshot.empty ? null : mapDoc(snapshot.docs[0])
}

/** Fetch every invoice issued to a customer, newest first. */
export const getCustomerInvoices = async (customerId) => {
  if (!customerId) return []
  const q = query(invoicesRef, where('customerId', '==', customerId))
  const snapshot = await getDocs(q)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Fetch every invoice on the platform, newest first (admin). */
export const getAllInvoices = async () => {
  const snapshot = await getDocs(invoicesRef)
  return sortByField(snapshot.docs.map(mapDoc), 'createdAt', 'desc')
}

/** Render a print-ready, redesigned invoice to PDF and trigger a download. */
export const downloadInvoicePdf = (invoice) => {
  if (!invoice) return

  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 16
  const money = (v) => formatCurrency(v, { maximumFractionDigits: 2 })
  const date = (v) => (v ? formatDate(v) : '—')
  const right = pageWidth - margin

  // --- Header: brand block + invoice meta ---
  doc.setFillColor(79, 70, 229)
  doc.rect(margin, 14, 12, 12, 'F')
  doc.setFillColor(255, 255, 255)
  doc.rect(margin + 3, 16.5, 2, 7, 'F')
  doc.rect(margin + 6, 16.5, 2, 7, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(15, 23, 42)
  doc.text('ServiceHub', margin + 17, 20)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(100, 116, 139)
  doc.text('Service Marketplace', margin + 17, 25)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(79, 70, 229)
  doc.text('INVOICE', right, 20, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(100, 116, 139)
  doc.text(`#${invoice.invoiceNumber ?? ''}`, right, 26, { align: 'right' })

  // --- Divider ---
  doc.setDrawColor(226, 232, 240)
  doc.line(margin, 32, right, 32)

  // --- Parties + service: two columns ---
  let y = 42
  const colLabel = (x, label) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7)
    doc.setTextColor(148, 163, 184)
    doc.text(label.toUpperCase(), x, y)
  }
  const colValue = (x, value) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(15, 23, 42)
    doc.text(String(value ?? '—'), x, y + 5)
  }

  colLabel(margin, 'Billed to')
  colValue(margin, invoice.customerName || '—')
  colLabel(right / 2, 'Provider')
  colValue(right / 2, invoice.providerName || '—')

  y += 16
  colLabel(margin, 'Service')
  colValue(margin, invoice.serviceTitle || '—')
  colLabel(right / 2, 'Booking date')
  colValue(right / 2, date(invoice.bookingDate))

  y += 16
  colLabel(margin, 'Payment method')
  colValue(margin, invoice.paymentMethod ? invoice.paymentMethod.charAt(0).toUpperCase() + invoice.paymentMethod.slice(1) : '—')
  colLabel(right / 2, 'Payment status')
  colValue(right / 2, invoice.paymentStatus ? invoice.paymentStatus.toUpperCase() : '—')

  y += 18
  doc.setDrawColor(226, 232, 240)
  doc.line(margin, y, right, y)

  // --- Itemised summary ---
  y += 10
  const row = (label, value, { bold = false, size = 10, color = [15, 23, 42] } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    doc.setFontSize(size)
    doc.setTextColor(...color)
    doc.text(label, margin, y)
    doc.text(value, right, y, { align: 'right' })
    y += bold ? 8 : 6
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(15, 23, 42)
  doc.text('Summary', margin, y)
  y += 8

  row(invoice.serviceTitle || 'Service booking', money(invoice.amount))
  if (Number(invoice.discount) > 0) row('Discount', `−${money(invoice.discount)}`)
  y += 2
  row('Total paid', money(invoice.finalAmount), { bold: true, size: 13, color: [79, 70, 229] })

  // --- Payment-issued line ---
  y += 12
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(100, 116, 139)
  doc.text(`Payment issued ${date(invoice.paymentDate ?? invoice.createdAt)} · Reference ${invoice.id ?? ''}`, margin, y)

  // --- Footer ---
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(8)
  doc.setTextColor(148, 163, 184)
  doc.text(
    'Thank you for using ServiceHub! Your digital invoice was generated automatically.',
    pageWidth / 2,
    pageHeight - 14,
    { align: 'center' }
  )

  doc.save(`${invoice.invoiceNumber ?? 'invoice'}.pdf`)
}

/**
 * Render a one-page booking summary to PDF — usable before a payment settles.
 * Mirrors the invoice layout but starts from a booking document.
 * @param {{ booking: object, customerName?: string, providerName?: string }} params
 */
export const downloadBookingSummaryPdf = ({ booking, customerName, providerName }) => {
  if (!booking) return

  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 16
  const right = pageWidth - margin
  const money = (v) => formatCurrency(v, { maximumFractionDigits: 2 })

  doc.setFillColor(79, 70, 229)
  doc.rect(margin, 14, 12, 12, 'F')
  doc.setFillColor(255, 255, 255)
  doc.rect(margin + 3, 16.5, 2, 7, 'F')
  doc.rect(margin + 6, 16.5, 2, 7, 'F')
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.setTextColor(15, 23, 42)
  doc.text('ServiceHub', margin + 17, 20)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(100, 116, 139)
  doc.text('Service Marketplace', margin + 17, 25)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(79, 70, 229)
  doc.text('BOOKING SUMMARY', right, 20, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(100, 116, 139)
  doc.text(`#${booking.id ?? ''}`, right, 26, { align: 'right' })

  doc.setDrawColor(226, 232, 240)
  doc.line(margin, 32, right, 32)

  let y = 42
  const label = (x, text) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7)
    doc.setTextColor(148, 163, 184)
    doc.text(text.toUpperCase(), x, y)
  }
  const value = (x, text) => {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.setTextColor(15, 23, 42)
    doc.text(String(text ?? '—'), x, y + 5)
  }

  label(margin, 'Customer')
  value(margin, customerName || booking.customerName || '—')
  label(right / 2, 'Provider')
  value(right / 2, providerName || booking.providerName || '—')

  y += 16
  label(margin, 'Service')
  value(margin, booking.serviceTitle || '—')
  label(right / 2, 'Contact number')
  value(right / 2, booking.phone || '—')

  y += 16
  label(margin, 'Booking date')
  value(margin, booking.bookingDate || '—')
  label(right / 2, 'Time')
  value(right / 2, booking.bookingTime || '—')

  y += 16
  label(margin, 'Address')
  value(margin, booking.address || '—')

  y += 18
  doc.setDrawColor(226, 232, 240)
  doc.line(margin, y, right, y)
  y += 10

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.setTextColor(15, 23, 42)
  doc.text('Summary', margin, y)
  y += 8

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(15, 23, 42)
  doc.text(booking.serviceTitle || 'Service booking', margin, y)
  doc.text(money(booking.price), right, y, { align: 'right' })
  y += 6
  doc.text('Status', margin, y)
  doc.text(String(booking.status ?? 'pending').toUpperCase(), right, y, { align: 'right' })
  y += 12
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(79, 70, 229)
  doc.text('Total', margin, y)
  doc.text(money(booking.price), right, y, { align: 'right' })

  doc.setFont('helvetica', 'italic')
  doc.setFontSize(8)
  doc.setTextColor(148, 163, 184)
  doc.text(
    'Booking summary generated on request — thanks for using ServiceHub!',
    pageWidth / 2,
    pageHeight - 14,
    { align: 'center' }
  )

  doc.save(`booking-${booking.id ?? 'summary'}.pdf`)
}
