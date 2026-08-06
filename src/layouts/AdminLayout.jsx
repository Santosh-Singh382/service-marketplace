// AdminLayout — shell for the admin console: fixed sidebar on desktop, a
// slide-in drawer on mobile, plus the shared top header and content area.

import { Suspense, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import AdminSidebar from '../components/admin/AdminSidebar'
import DashboardHeader from '../components/layout/DashboardHeader'
import PageSkeleton from '../components/PageSkeleton'
import { STORAGE_KEYS } from '../constants'

const readCollapsed = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.ADMIN_SIDEBAR) === '1'
  } catch {
    return false
  }
}

const AdminLayout = () => {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const closeDrawer = () => setDrawerOpen(false)

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev
      try {
        window.localStorage.setItem(STORAGE_KEYS.ADMIN_SIDEBAR, next ? '1' : '0')
      } catch {
        // localStorage unavailable — keep the in-memory state only.
      }
      return next
    })
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Desktop sidebar */}
      <div className="sticky top-0 hidden h-screen shrink-0 lg:block">
        <AdminSidebar collapsed={collapsed} />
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
              className="fixed inset-y-0 left-0 z-50 shadow-2xl lg:hidden"
            >
              <div className="relative h-full">
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-500 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
                <AdminSidebar onNavigate={closeDrawer} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex min-h-screen flex-1 flex-col">
        <DashboardHeader
          onMenuClick={() => setDrawerOpen(true)}
          onCollapseToggle={toggleCollapse}
          sidebarCollapsed={collapsed}
        />
        <main className="flex-1 overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
