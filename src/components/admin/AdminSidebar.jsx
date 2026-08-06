// AdminSidebar — navigation menu for the admin console. Supports a collapsed
// (icon-only) mode for desktop and a slide-in drawer on mobile.

import { NavLink, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { Sparkles, LogOut } from 'lucide-react'
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  FolderTree,
  Briefcase,
  CalendarCheck,
  Star,
  Settings,
  CreditCard,
  TicketPercent,
  MessageSquareWarning,
} from 'lucide-react'
import Logo from '../layout/Logo'
import { useAuth } from '../../context/AuthContext'
import { cn } from '../../utils'

const LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/providers', label: 'Providers', icon: ShieldCheck },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/services', label: 'Services', icon: Briefcase },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
  { to: '/admin/complaints', label: 'Complaints', icon: MessageSquareWarning },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

const AdminSidebar = ({ onNavigate, collapsed = false }) => {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Logged out successfully')
      navigate('/', { replace: true })
    } catch (error) {
      toast.error(error?.message || 'Failed to log out')
    }
  }

  return (
    <aside
      className={cn(
        'flex h-full flex-col border-r border-slate-200 bg-white transition-[width] duration-300 dark:border-slate-800 dark:bg-slate-950',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div
        className={cn(
          'flex items-center border-b border-slate-100 dark:border-slate-800',
          collapsed ? 'justify-center px-0 py-5' : 'px-5 py-5'
        )}
      >
        {collapsed ? (
          <span
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-glow"
            title="ServiceHub"
          >
            <Sparkles className="h-5 w-5" />
          </span>
        ) : (
          <Logo />
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {!collapsed && (
          <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Management
          </p>
        )}
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            onClick={onNavigate}
            title={collapsed ? link.label : undefined}
            className={({ isActive }) =>
              cn(
                'group flex items-center rounded-xl text-sm font-medium transition',
                collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5',
                isActive
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-200'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              )
            }
          >
            {({ isActive }) => (
              <>
                <link.icon
                  className={cn(
                    'h-4 w-4 shrink-0',
                    isActive ? 'text-brand-600 dark:text-brand-300' : 'text-slate-400 group-hover:text-slate-500'
                  )}
                />
                {!collapsed && link.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {!collapsed && (
        <div className="border-t border-slate-100 p-4 dark:border-slate-800">
          <div className="rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 p-4 text-white shadow-soft">
            <p className="text-sm font-semibold">Platform health</p>
            <p className="mt-1 text-xs text-brand-100">
              Keep the marketplace safe — review providers and moderate content.
            </p>
          </div>
        </div>
      )}

      <div className="border-t border-slate-100 p-3 dark:border-slate-800">
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? 'Log out' : undefined}
          className={cn(
            'group flex w-full items-center rounded-xl text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-rose-500/10 dark:hover:text-rose-400',
            collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3 py-2.5'
          )}
        >
          <LogOut className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
          {!collapsed && 'Log out'}
        </button>
      </div>
    </aside>
  )
}

export default AdminSidebar
