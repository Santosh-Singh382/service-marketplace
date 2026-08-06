// User roles supported by the marketplace.
// Kept centralised so role checks stay in one place.

export const ROLES = Object.freeze({
  CUSTOMER: 'customer',
  PROVIDER: 'provider',
  ADMIN: 'admin',
})

export const ROLE_OPTIONS = [
  { value: ROLES.CUSTOMER, label: 'Customer' },
  { value: ROLES.PROVIDER, label: 'Service Provider' },
]

// Provider verification lifecycle.
// Only providers with `verificationStatus === 'approved'` can publish services.
export const VERIFICATION_STATUS = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
})

// Legacy accounts created before the admin panel may still carry `'verified'`.
export const IS_APPROVED = new Set(['approved', 'verified'])

export const VERIFICATION_LABELS = Object.freeze({
  [VERIFICATION_STATUS.PENDING]: 'Pending',
  [VERIFICATION_STATUS.APPROVED]: 'Approved',
  [VERIFICATION_STATUS.REJECTED]: 'Rejected',
})

// Account lifecycle — admins block/unblock; blocked users can't sign in.
export const USER_STATUS = Object.freeze({
  ACTIVE: 'active',
  BLOCKED: 'blocked',
})

export const USER_STATUS_LABELS = Object.freeze({
  [USER_STATUS.ACTIVE]: 'Active',
  [USER_STATUS.BLOCKED]: 'Blocked',
})

// Service categories a provider can choose from.
export const PROVIDER_CATEGORIES = [
  'Home Cleaning',
  'Plumbing',
  'Electrical',
  'Painting',
  'Carpentry',
  'Beauty',
  'Babysitting',
  'Auto Care',
  'Photography',
  'Tech Support',
  'Bathroom Reno',
  'Catering',
  'Moving',
  'Pet Care',
  'Landscaping',
  'Other',
]

// Service listing categories shown on the marketplace.
export const SERVICE_CATEGORIES = [
  'Cleaning',
  'Electrician',
  'Plumbing',
  'Carpenter',
  'AC Repair',
  'Beauty Service',
  'Painting',
  'Tutor',
  'Appliance Repair',
  'Photography',
]

// Lucide icon used for each service category (marketplace tiles).
export const SERVICE_CATEGORY_ICONS = Object.freeze({
  Cleaning: 'Sparkles',
  Electrician: 'Zap',
  Plumbing: 'Wrench',
  Carpenter: 'Hammer',
  'AC Repair': 'Fan',
  'Beauty Service': 'Brush',
  Painting: 'PaintRoller',
  Tutor: 'GraduationCap',
  'Appliance Repair': 'Settings',
  Photography: 'Camera',
})

// Lifecycle of a service listing.
export const SERVICE_STATUS = Object.freeze({
  ACTIVE: 'active',
  DRAFT: 'draft',
  ARCHIVED: 'archived',
})

export const SERVICE_STATUS_LABELS = Object.freeze({
  [SERVICE_STATUS.ACTIVE]: 'Active',
  [SERVICE_STATUS.DRAFT]: 'Draft',
  [SERVICE_STATUS.ARCHIVED]: 'Archived',
})

// Statuses that count as a live, bookable listing. New listings are created
// with 'active', but legacy/imported data may carry 'approved' or 'published'
// instead — all of them must stay visible and bookable.
export const ACTIVE_SERVICE_STATUSES = Object.freeze(['active', 'approved', 'published'])

/** Case-insensitive availability check used by the marketplace and booking flow. */
export const isActiveServiceStatus = (status) => {
  if (!status) return false
  return ACTIVE_SERVICE_STATUSES.includes(String(status).toLowerCase())
}

// Lifecycle of a booking request.
export const BOOKING_STATUS = Object.freeze({
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
})

export const BOOKING_STATUS_LABELS = Object.freeze({
  [BOOKING_STATUS.PENDING]: 'Pending',
  [BOOKING_STATUS.ACCEPTED]: 'Accepted',
  [BOOKING_STATUS.REJECTED]: 'Rejected',
  [BOOKING_STATUS.COMPLETED]: 'Completed',
  [BOOKING_STATUS.CANCELLED]: 'Cancelled',
})

// Time slots offered when booking or rescheduling a service.
export const TIME_SLOTS = [
  '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM',
]

// Notification categories used by the in-app notification system.
export const NOTIFICATION_TYPES = Object.freeze({
  BOOKING: 'booking',
  PAYMENT: 'payment',
  CHAT: 'chat',
  REVIEW: 'review',
  SYSTEM: 'system',
  EMERGENCY: 'emergency',
})

// Booking priority — emergency bookings are flagged so providers can spot
// them instantly in their request queue.
export const BOOKING_PRIORITY = Object.freeze({
  NORMAL: 'normal',
  EMERGENCY: 'emergency',
})

export const BOOKING_PRIORITY_LABELS = Object.freeze({
  [BOOKING_PRIORITY.NORMAL]: 'Normal',
  [BOOKING_PRIORITY.EMERGENCY]: 'Emergency',
})

// Categories available for one-tap emergency booking.
export const EMERGENCY_CATEGORIES = ['Electrician', 'Plumbing', 'Medical', 'Locksmith']

// Service-area radius options (km) a provider can offer coverage within.
export const SERVICE_RADIUS_OPTIONS = [
  { value: 5, label: '5 km' },
  { value: 10, label: '10 km' },
  { value: 20, label: '20 km' },
]

export const DEFAULT_SERVICE_RADIUS = 10

// Promo campaigns a coupon can belong to (powers the promo banner).
export const PROMO_TYPES = Object.freeze({
  LIMITED: 'limited',
  SEASONAL: 'seasonal',
  WELCOME: 'welcome',
})

export const PROMO_TYPES_LABELS = Object.freeze({
  [PROMO_TYPES.LIMITED]: 'Limited time offer',
  [PROMO_TYPES.SEASONAL]: 'Seasonal discount',
  [PROMO_TYPES.WELCOME]: 'Welcome offer',
})

// Calendar seasons used to match seasonal coupons.
export const SEASONS = Object.freeze({
  WINTER: 'winter',
  SPRING: 'spring',
  SUMMER: 'summer',
  FALL: 'fall',
})

/** Map a month (0–11) to its season. */
export const seasonForMonth = (month = new Date().getMonth()) => {
  if (month <= 1 || month === 11) return SEASONS.WINTER
  if (month <= 4) return SEASONS.SPRING
  if (month <= 7) return SEASONS.SUMMER
  return SEASONS.FALL
}

// Referral reward amounts (wallet credits).
export const REFERRAL_REWARDS = Object.freeze({
  REFERRER: 5,
  FRIEND: 5,
})

// Lifecycle of a support/complaint ticket.
export const COMPLAINT_STATUS = Object.freeze({
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
})

export const COMPLAINT_STATUS_LABELS = Object.freeze({
  [COMPLAINT_STATUS.OPEN]: 'Open',
  [COMPLAINT_STATUS.IN_PROGRESS]: 'In progress',
  [COMPLAINT_STATUS.RESOLVED]: 'Resolved',
  [COMPLAINT_STATUS.CLOSED]: 'Closed',
})

// Wallet ledger entry types.
export const WALLET_TRANSACTION_TYPES = Object.freeze({
  CREDIT: 'credit',
  DEBIT: 'debit',
  REFUND: 'refund',
})

// Discount model for coupons.
export const COUPON_TYPES = Object.freeze({
  PERCENT: 'percent',
  FIXED: 'fixed',
})

// Payload types a chat message can carry.
export const MESSAGE_TYPES = Object.freeze({
  TEXT: 'text',
  IMAGE: 'image',
  FILE: 'file',
})

// Lifecycle of a support ticket.
export const SUPPORT_STATUS = Object.freeze({
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  CLOSED: 'closed',
})

export const SUPPORT_STATUS_LABELS = Object.freeze({
  [SUPPORT_STATUS.OPEN]: 'Open',
  [SUPPORT_STATUS.IN_PROGRESS]: 'In progress',
  [SUPPORT_STATUS.RESOLVED]: 'Resolved',
  [SUPPORT_STATUS.CLOSED]: 'Closed',
})

// Lifecycle of a payment record.
export const PAYMENT_STATUS = Object.freeze({
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
})

export const PAYMENT_STATUS_LABELS = Object.freeze({
  [PAYMENT_STATUS.PENDING]: 'Pending',
  [PAYMENT_STATUS.PAID]: 'Paid',
  [PAYMENT_STATUS.FAILED]: 'Failed',
  [PAYMENT_STATUS.REFUNDED]: 'Refunded',
})

// Payment methods accepted at checkout.
export const PAYMENT_METHODS = Object.freeze({
  ONLINE: 'online',
  CASH: 'cash',
  WALLET: 'wallet',
})

export const PAYMENT_METHOD_LABELS = Object.freeze({
  [PAYMENT_METHODS.ONLINE]: 'Online',
  [PAYMENT_METHODS.CASH]: 'Cash on Service',
  [PAYMENT_METHODS.WALLET]: 'Wallet',
})

// Lifecycle of a refund request attached to a payment.
export const REFUND_STATUS = Object.freeze({
  NONE: 'none',
  REQUESTED: 'requested',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  COMPLETED: 'completed',
})

export const REFUND_STATUS_LABELS = Object.freeze({
  [REFUND_STATUS.NONE]: 'None',
  [REFUND_STATUS.REQUESTED]: 'Requested',
  [REFUND_STATUS.APPROVED]: 'Approved',
  [REFUND_STATUS.REJECTED]: 'Rejected',
  [REFUND_STATUS.COMPLETED]: 'Completed',
})

// Firestore collection names used across the app.
export const COLLECTIONS = Object.freeze({
  USERS: 'users',
  BOOKINGS: 'bookings',
  SERVICES: 'services',
  REVIEWS: 'reviews',
  NOTIFICATIONS: 'notifications',
  CATEGORIES: 'categories',
  SETTINGS: 'settings',
  SUPPORT: 'support',
  CONVERSATIONS: 'conversations',
  WALLETS: 'wallets',
  COUPONS: 'coupons',
  COMPLAINTS: 'complaints',
  TOKENS: 'userNotificationTokens',
  PAYMENTS: 'payments',
  INVOICES: 'invoices',
  FAVORITE_PROVIDERS: 'favoriteProviders',
  REFERRALS: 'referrals',
  REFERRAL_CLAIMS: 'referralClaims',
})

// Fixed document id used for the single platform-settings document.
export const SETTINGS_DOC = 'platform'

// Document id used for the cached dashboard-analytics snapshot inside `settings`.
export const DASHBOARD_ANALYTICS_DOC = 'dashboard-analytics'

// Firebase Storage top-level folders.
export const STORAGE_FOLDERS = Object.freeze({
  PROFILE_IMAGES: 'profile-images',
  BUSINESS_IMAGES: 'business-images',
  SERVICE_IMAGES: 'services',
  PORTFOLIO_IMAGES: 'portfolio-images',
  CERTIFICATES: 'certificates',
  CHAT_FILES: 'chat-files',
  REVIEW_IMAGES: 'review-images',
})

// Local-storage keys.
export const STORAGE_KEYS = Object.freeze({
  THEME: 'sm-theme',
  ADMIN_SIDEBAR: 'sm-admin-sidebar',
  LANGUAGE: 'sm-language',
  LOCATION: 'sm-location',
  SAVED_LOCATIONS: 'sm-saved-locations',
  RECENTLY_VIEWED: 'sm-recently-viewed',
  PROMO_COUPON: 'sm-promo-coupon',
})
