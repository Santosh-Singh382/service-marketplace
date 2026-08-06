// AI assistant service — a lightweight, rule-based helper that answers common
// questions about ServiceHub. It has no API dependency, so it works offline
// and never leaves the user's device. Intents are matched against the message
// with simple keyword scoring.

import { EMERGENCY_CATEGORIES } from '../constants'

const EMERGENCY_LIST = EMERGENCY_CATEGORIES.join(', ').toLowerCase()

const INTENTS = [
  {
    id: 'greeting',
    keywords: ['hi', 'hello', 'hey', 'namaste', 'yo ', 'good morning', 'good evening'],
    reply:
      'Hello! 👋 I\'m the ServiceHub assistant. I can help you find a service, book a professional, or answer questions about payments, coupons and your bookings. What do you need?',
  },
  {
    id: 'emergency',
    keywords: ['emergency', 'urgent', 'asap', 'right now', 'immediately', 'leak', 'urgently'],
    reply:
      'I can raise an emergency request for you right away. One-tap emergency booking covers ' +
      `${EMERGENCY_LIST}. Open the Emergency booking page, pick your location, and we'll match the nearest available provider instantly. 🚨`,
    actions: [{ label: 'Emergency booking', to: '/emergency' }],
  },
  {
    id: 'find_service',
    keywords: ['find', 'search', 'near me', 'nearby', 'need a', 'want a', 'looking for', 'book a', 'book an', 'hire', 'plumber', 'electrician', 'cleaner', 'ac repair', 'mechanic', 'painter', 'tutor'],
    reply: (ctx) => {
      const area = ctx?.location?.address
        ? ` Near ${ctx.location.address}, the marketplace can show you providers who serve your area.`
        : ' Turn on your location (or set one on the map) so we can show providers near you.'
      return `Great — you can browse the marketplace and filter by category, price, rating and radius.${area} Browse services or search for the exact service you need.`
    },
    actions: [{ label: 'Browse services', to: '/services' }],
  },
  {
    id: 'book',
    keywords: ['book', 'booking', 'schedule', 'reserve', 'appointment', 'slot'],
    reply:
      'To book: open a service, tap "Book this service", then pick a date, time slot, your address and phone number. The provider will confirm your request — you\'ll see updates in My Bookings. ✅',
    actions: [{ label: 'My bookings', to: '/customer/bookings' }],
  },
  {
    id: 'cancel',
    keywords: ['cancel', 'cancellation', 'refund my booking', 'cancel my'],
    reply:
      'You can cancel a pending or accepted booking from its details page — tap "Cancel booking". The provider is notified right away. For completed/payed bookings, request a refund through the payment details page. ↩️',
  },
  {
    id: 'payment',
    keywords: ['pay', 'payment', 'pay for', 'paid', 'card', 'wallet', 'checkout'],
    reply:
      'You can pay online, with your wallet balance, or cash on service. Head to the booking\'s Payment card and pick the method that suits you. Your digital invoice is generated the moment a payment settles. 💳',
    actions: [{ label: 'My wallet', to: '/customer/wallet' }],
  },
  {
    id: 'coupon',
    keywords: ['coupon', 'promo', 'discount', 'code', 'offer', 'voucher'],
    reply:
      'Apply a coupon at checkout by entering the code — or use the auto-apply from the promo banner. Discounts are applied before you confirm the payment. Check the marketplace promo banner for the latest offers! 🎁',
  },
  {
    id: 'referral',
    keywords: ['refer', 'referral', 'invite', 'friend bonus', 'earn'],
    reply:
      'You can earn wallet credit by inviting friends. Share your referral code from the Referrals page — you both get a bonus when they use it on signup. 🤝',
    actions: [{ label: 'Referrals', to: '/referrals' }],
  },
  {
    id: 'favorites',
    keywords: ['favorite', 'favourite', 'save service', 'saved', 'bookmark', 'shortlist'],
    reply:
      'You can save services to a favorites list using the bookmark on each listing, and follow favorite providers too. Find everything under the Favorites menu. ⭐',
  },
  {
    id: 'location',
    keywords: ['location', 'where are you', 'set location', 'change location', 'address'],
    reply:
      'You can set your location from the Saved Locations page — search an address or use "My location". Providers are then filtered by their service radius so you only see those who can reach you. 📍',
    actions: [{ label: 'Saved locations', to: '/locations' }],
  },
  {
    id: 'language',
    keywords: ['language', 'hindi', 'english', 'भाषा', 'हिंदी', 'हिन्दी'],
    reply:
      'ServiceHub supports English and हिंदी (Hindi). Use the language switcher in the header to change between them. 🌐',
  },
  {
    id: 'qr',
    keywords: ['qr', 'verify booking', 'scan', 'barcode'],
    reply:
      'Every booking has a QR code on its details page. Show it to the provider when they arrive, or scan it to verify a booking on the spot. The provider can verify it from their booking view too. 🔳',
  },
  {
    id: 'invoice',
    keywords: ['invoice', 'receipt', 'bill', 'pdf', 'download invoice'],
    reply:
      'Your digital invoice is available under the payment for each booking. You can view it on screen or download it as a PDF — it includes the service, provider, dates and amounts. 🧾',
  },
  {
    id: 'thanks',
    keywords: ['thanks', 'thank you', 'thanks a lot', 'thankyou', 'awesome', 'great help'],
    reply: 'You\'re welcome! 😊 Is there anything else I can help you with?',
  },
]

const fallbackReply =
  'I\'m not sure about that one yet, but I can help with finding services, booking, payments, coupons, referrals, location and more. Try one of the suggestions below, or ask me something like "find a plumber near me".'

/**
 * Ask the assistant a question.
 * @param {string} message
 * @param {{ profile?: object, location?: object|null }} context
 * @returns {{ text: string, intent: string, suggestions: string[], actions?: Array<{label: string, to: string}> }}
 */
export const askAssistant = (message, context = {}) => {
  const text = String(message ?? '').toLowerCase()
  if (!text.trim()) {
    return { text: 'Type a question and I\'ll do my best to help.', intent: 'empty', suggestions: getAssistantSuggestions() }
  }

  let best = null
  let bestScore = 0
  for (const intent of INTENTS) {
    const score = intent.keywords.reduce(
      (total, keyword) => (text.includes(keyword) ? total + keyword.length : total),
      0
    )
    if (score > bestScore) {
      bestScore = score
      best = intent
    }
  }

  if (!best) {
    return { text: fallbackReply, intent: 'unknown', suggestions: getAssistantSuggestions() }
  }
  const reply = typeof best.reply === 'function' ? best.reply(context) : best.reply
  return {
    text: reply,
    intent: best.id,
    actions: best.actions ?? [],
    suggestions: suggestionsFor(best.id),
  }
}

/** Suggested quick questions for the chat launcher. */
export const getAssistantSuggestions = () => [
  'Find a nearby electrician',
  'How do I book a service?',
  'Can I cancel a booking?',
  'How do payments work?',
  'I need help urgently',
]

const suggestionsFor = (intent) => {
  switch (intent) {
    case 'emergency':
      return ['How do I book a service?', 'Find a nearby electrician']
    case 'find_service':
      return ['Book AC repair', 'How do payments work?']
    case 'payment':
      return ['How do I book a service?', 'Can I cancel a booking?']
    case 'book':
      return ['Can I cancel a booking?', 'How do payments work?']
    case 'cancel':
      return ['How do payments work?', 'I need help urgently']
    default:
      return getAssistantSuggestions()
  }
}
