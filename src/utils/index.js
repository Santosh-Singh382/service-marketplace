// Small utility helpers used throughout the app.

/** Combine class names, dropping any falsy values. */
export const cn = (...classes) => classes.filter(Boolean).join(' ')

/** Format a number as USD currency, defaulting to whole dollars. */
export const formatCurrency = (value, { maximumFractionDigits = 0 } = {}) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits,
  }).format(Number(value) || 0)

/** Format a Firestore Timestamp / Date / ISO string to a readable date. */
export const formatDate = (value) => {
  if (!value) return '—'
  const date = value?.toDate ? value.toDate() : new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/** Format a Firestore Timestamp / Date / ISO string to a 12-hour time. */
export const formatTime = (value) => {
  if (!value) return ''
  const date = value?.toDate ? value.toDate() : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

/** First letter uppercase — used for avatar fallbacks. */
export const initials = (name = '') => {
  const parts = name.trim().split(/\s+/).slice(0, 2)
  return parts.map((p) => p[0]?.toUpperCase() ?? '').join('') || 'U'
}

/** Split a comma-separated string into a trimmed array of non-empty items. */
export const parseList = (value = '') =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

/** Join an array into a comma-separated string for form inputs. */
export const formatList = (list = []) => (Array.isArray(list) ? list.join(', ') : '')

/**
 * Sort a list by a document field, client-side.
 * Handles Firestore Timestamps (via toMillis), numbers and strings so list
 * queries don't need composite indexes to combine `where` + `orderBy`.
 * @param {Array} list
 * @param {string} field
 * @param {'asc'|'desc'} direction
 */
export const sortByField = (list = [], field, direction = 'desc') => {
  const dir = direction === 'asc' ? 1 : -1
  const valueOf = (item) => {
    const raw = item?.[field]
    return raw?.toMillis ? raw.toMillis() : raw
  }
  return [...list].sort((a, b) => {
    const av = valueOf(a)
    const bv = valueOf(b)
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir
    return String(av ?? '').localeCompare(String(bv ?? '')) * dir
  })
}
