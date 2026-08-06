// DashboardLayout — sidebar + mobile drawer + main content area for protected pages.

import { Suspense, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Outlet, useNavigate } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import DashboardHeader from '../components/layout/DashboardHeader'
import AiAssistant from '../components/ai/AiAssistant'
import PageSkeleton from '../components/PageSkeleton'
import { useAuth } from '../context/AuthContext'

const DashboardLayout = () => {
  const { role } = useAuth()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Closing the drawer on navigation makes the mobile UX feel snappy.
  const closeDrawer = () => setDrawerOpen(false)
  const handleNavigate = () => {
    // No-op: NavLink already navigates; we just close the drawer.
    closeDrawer()
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <Sidebar role={role} onNavigate={() => {}} />
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeDrawer}
              className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              key="drawer"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed inset-y-0 left-0 z-50 w-72 shadow-2xl lg:hidden"
            >
              <div className="relative h-full">
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/0 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
                <Sidebar role={role} onNavigate={handleNavigate} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex min-h-screen flex-1 flex-col">
        <DashboardHeader onMenuClick={() => setDrawerOpen(true)} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Suspense fallback={<PageSkeleton />}>
            <Outlet context={{ navigate }} />
          </Suspense>
        </main>
      </div>

      <AiAssistant />
    </div>
  )
}

export default DashboardLayout
