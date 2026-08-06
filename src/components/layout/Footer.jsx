// Footer — public-facing footer with brand, navigation, and contact info.

import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin } from 'lucide-react'
import Logo from './Logo'

const Facebook = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.2 0-1-.1-1.9-.1-1.9 0-3.3 1.2-3.3 3.4V11H8.5v3h2.7v7h2.3z" />
  </svg>
)

const Twitter = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M17.8 4h2.6l-5.7 6.5L21.4 20h-5.2l-4.1-5.3L7.4 20H4.8l6.1-7L4 4h5.4l3.7 4.9L17.8 4zm-.9 14.4h1.5L7.8 5.5H6.2l10.7 12.9z" />
  </svg>
)

const Instagram = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
)

const Footer = () => {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="container-app grid gap-10 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            ServiceHub connects you with trusted local professionals for every job
            — from home cleaning to web design. Book confidently, get it done.
          </p>
          <div className="mt-5 flex items-center gap-2">
            <a
              href="#"
              aria-label="Facebook"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-brand-50 hover:text-brand-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href="#"
              aria-label="Twitter"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-brand-50 hover:text-brand-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <Twitter className="h-4 w-4" />
            </a>
            <a
              href="#"
              aria-label="Instagram"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-brand-50 hover:text-brand-600 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <Instagram className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold">Company</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li>
              <Link to="/" className="hover:text-brand-600 dark:hover:text-brand-300">
                Home
              </Link>
            </li>
            <li>
              <a href="#services" className="hover:text-brand-600 dark:hover:text-brand-300">
                Services
              </a>
            </li>
            <li>
              <a href="#how-it-works" className="hover:text-brand-600 dark:hover:text-brand-300">
                How it works
              </a>
            </li>
            <li>
              <Link to="/register" className="hover:text-brand-600 dark:hover:text-brand-300">
                Become a provider
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold">Contact</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4" /> support@servicehub.app
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4" /> +1 (555) 123-4567
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4" /> San Francisco, CA
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200 py-5 dark:border-slate-800">
        <div className="container-app flex flex-col items-center justify-between gap-2 text-xs text-slate-500 sm:flex-row dark:text-slate-400">
          <p>© {year} ServiceHub. All rights reserved.</p>
          <p>
            Built with React, Firebase &amp; Tailwind CSS.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
