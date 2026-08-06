// PublicLayout — used for the public marketing site (Home, Login, Register, etc.).

import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import PromoBanner from '../components/PromoBanner'
import AiAssistant from '../components/ai/AiAssistant'
import PageSkeleton from '../components/PageSkeleton'

const PublicLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      <PromoBanner />
      <Navbar />
      <main className="flex-1">
        <Suspense fallback={<div className="px-4 py-8 sm:px-6"><PageSkeleton /></div>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <AiAssistant />
    </div>
  )
}

export default PublicLayout
