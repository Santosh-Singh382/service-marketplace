// i18n setup — English (default) and Hindi with automatic browser detection
// and localStorage persistence (`sm-language`).

import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { STORAGE_KEYS } from '../constants'
import en from './locales/en'
import hi from './locales/hi'

// Custom detector: honour the stored preference first, then the browser's
// language. The chosen language is always persisted back to localStorage so
// it survives page refreshes.
const languageDetector = {
  type: 'languageDetector',
  async: false,
  detect: () => {
    const stored = window.localStorage.getItem(STORAGE_KEYS.LANGUAGE)
    if (stored === 'en' || stored === 'hi') return stored
    const nav = (navigator.language || 'en').toLowerCase()
    return nav.startsWith('hi') ? 'hi' : 'en'
  },
  init: () => {},
  cacheUserLanguage: (lng) => {
    if (lng === 'en' || lng === 'hi') window.localStorage.setItem(STORAGE_KEYS.LANGUAGE, lng)
  },
}

i18n
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'hi'],
    interpolation: { escapeValue: false },
  })

export default i18n
