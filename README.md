# service-marketplace

A full-stack service marketplace — React (Vite) frontend with Firebase Auth + Firestore, and an Express upload server backed by Cloudinary.

## Features

- Browse & book home services (plumbers, electricians, cleaners, AC repair, etc.)
- Firebase Authentication + Firestore
- Online / wallet / cash payments with invoices (PDF + QR)
- Coupons, referrals, wallet credit, refunds
- Google Maps geocoding & provider radius filtering
- Hindi + English i18n
- AI assistant chat, emergency bookings, notifications
- Admin dashboard with analytics & Excel export

## Getting started

1. Install dependencies:

   ```sh
   npm install
   npm --prefix server install
   ```

2. Create your env files from the examples:

   ```sh
   cp .env.example .env
   cp server/.env.example server/.env
   ```

3. Fill in your Firebase and Cloudinary credentials, then run:

   ```sh
   npm run dev
   ```

The frontend runs on `http://localhost:5173` and proxies `/api` to the upload server on `http://localhost:4000`.

## Tech stack

- React 19 + Vite + Tailwind CSS
- Firebase (Auth + Firestore)
- Express + Multer + Cloudinary
- Leaflet / Google Maps
- Recharts, jsPDF, xlsx

## Security

- Never commit `.env` / `server/.env` — only `.env.example` files are tracked.
- The Cloudinary API secret lives only on the server, never in the frontend.
