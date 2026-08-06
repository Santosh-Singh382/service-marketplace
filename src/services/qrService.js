// QR service — encodes a booking into a compact payload that can be rendered
// as a QR code and decoded back for on-device verification.

const VERSION = '1'

/** Build the JSON payload embedded in a booking QR code. */
export const buildBookingPayload = (booking = {}) => ({
  v: VERSION,
  id: booking.id,
  service: booking.serviceTitle ?? '',
  provider: booking.providerName ?? '',
  customer: booking.customerName ?? '',
  date: booking.bookingDate ?? '',
  time: booking.bookingTime ?? '',
  price: Number(booking.price) || 0,
  status: booking.status ?? '',
})

/** Serialise a booking into the string shown inside the QR code. */
export const encodeBooking = (booking = {}) => JSON.stringify(buildBookingPayload(booking))

/** Parse a QR payload back into a plain object. Returns null when invalid. */
export const parseBookingPayload = (payload) => {
  try {
    const parsed = JSON.parse(payload)
    if (!parsed || parsed.v !== VERSION || !parsed.id) return null
    return parsed
  } catch {
    return null
  }
}

/**
 * Verify a decoded payload against a live booking document.
 * Returns `{ valid, reasons: string[] }`.
 * @param {object} booking the Firestore booking document
 * @param {object} payload the decoded QR payload
 */
export const verifyBooking = (booking = {}, payload = {}) => {
  const reasons = []
  if (!booking?.id || booking.id !== payload.id) reasons.push('Booking id does not match.')
  if (booking.serviceTitle && payload.service && booking.serviceTitle !== payload.service) {
    reasons.push('Service title does not match.')
  }
  if (booking.providerName && payload.provider && booking.providerName !== payload.provider) {
    reasons.push('Provider does not match.')
  }
  if (booking.bookingDate && payload.date && booking.bookingDate !== payload.date) {
    reasons.push('Booking date does not match.')
  }
  if (booking.status === 'cancelled') reasons.push('This booking has been cancelled.')
  return { valid: reasons.length === 0, reasons }
}
