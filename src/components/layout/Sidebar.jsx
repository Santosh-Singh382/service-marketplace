// Sidebar — role-aware navigation for the dashboard area.
// Each role gets its own item set; the active item is highlighted.

import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  UserRound,
  Users,
  Briefcase,
  Heart,
  HeartHandshake,
  Calendar,
  CalendarDays,
  ShieldCheck,
  FolderTree,
  CalendarCheck,
  Star,
  Settings,
  MessageCircle,
  Wallet,
  TrendingUp,
  Banknote,
  TicketPercent,
  MessageSquareWarning,
  CreditCard,
  Receipt,
  Siren,
  MapPin,
  Gift,
  LogOut,
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import Logo from './Logo'
import { useAuth } from '../../context/AuthContext'
import { ROLES } from '../../constants'
import { cn } from '../../utils'

const linksByRole = {
  [ROLES.CUSTOMER]: [
    { to: '/customer/dashboard', labelKey: 'sidebar.overview', icon: LayoutDashboard },
    { to: '/emergency', labelKey: 'nav.emergency', icon: Siren },
    { to: '/customer/bookings', labelKey: 'sidebar.myBookings', icon: Calendar },
    { to: '/customer/favorites', labelKey: 'sidebar.savedServices', icon: Heart },
    { to: '/customer/favorite-providers', labelKey: 'sidebar.favoriteProviders', icon: HeartHandshake },
    { to: '/locations', labelKey: 'sidebar.locations', icon: MapPin },
    { to: '/referrals', labelKey: 'sidebar.referrals', icon: Gift },
    { to: '/customer/wallet', labelKey: 'sidebar.wallet', icon: Wallet },
    { to: '/customer/payments', labelKey: 'sidebar.payments', icon: Receipt },
    { to: '/customer/reviews', labelKey: 'sidebar.myReviews', icon: Star },
    { to: '/customer/chat', labelKey: 'sidebar.messages', icon: MessageCircle },
    { to: '/customer/complaints', labelKey: 'sidebar.reportIssue', icon: MessageSquareWarning },
    { to: '/verify-booking', labelKey: 'qr.title', icon: ShieldCheck },
    { to: '/customer/profile', labelKey: 'sidebar.myProfile', icon: UserRound },
  ],
  [ROLES.PROVIDER]: [
    { to: '/provider/dashboard', labelKey: 'sidebar.overview', icon: LayoutDashboard },
    { to: '/provider/bookings', labelKey: 'sidebar.bookingRequests', icon: Calendar },
    { to: '/provider/calendar', labelKey: 'sidebar.calendar', icon: CalendarDays },
    { to: '/provider/analytics', labelKey: 'sidebar.analytics', icon: TrendingUp },
    { to: '/provider/earnings', labelKey: 'sidebar.earnings', icon: Banknote },
    { to: '/provider/services', labelKey: 'sidebar.myServices', icon: Briefcase },
    { to: '/provider/reviews', labelKey: 'sidebar.reviews', icon: Star },
    { to: '/provider/chat', labelKey: 'sidebar.messages', icon: MessageCircle },
    { to: '/provider/complaints', labelKey: 'sidebar.reportIssue', icon: MessageSquareWarning },
    { to: '/verify-booking', labelKey: 'qr.title', icon: ShieldCheck },
    { to: '/provider/profile', labelKey: 'sidebar.businessProfile', icon: UserRound },
  ],
  [ROLES.ADMIN]: [
    { to: '/admin/dashboard', labelKey: 'sidebar.dashboard', icon: LayoutDashboard },
    { to: '/admin/users', labelKey: 'sidebar.users', icon: Users },
    { to: '/admin/providers', labelKey: 'sidebar.providers', icon: ShieldCheck },
    { to: '/admin/categories', labelKey: 'sidebar.categories', icon: FolderTree },
    { to: '/admin/services', labelKey: 'sidebar.myServices', icon: Briefcase },
    { to: '/admin/bookings', labelKey: 'sidebar.bookings', icon: CalendarCheck },
    { to: '/admin/reviews', labelKey: 'sidebar.reviews', icon: Star },
    { to: '/admin/payments', labelKey: 'sidebar.payments', icon: CreditCard },
    { to: '/admin/coupons', labelKey: 'sidebar.coupons', icon: TicketPercent },
    { to: '/admin/complaints', labelKey: 'sidebar.complaints', icon: MessageSquareWarning },
    { to: '/admin/settings', labelKey: 'sidebar.settings', icon: Settings },
  ],
}

const roleMenuKey = {
  [ROLES.CUSTOMER]: 'sidebar.customerMenu',
  [ROLES.PROVIDER]: 'sidebar.providerMenu',
  [ROLES.ADMIN]: 'sidebar.adminMenu',
}

const Sidebar = ({ role, onNavigate }) => {
  const links = linksByRole[role] ?? []
  const { logout } = useAuth()
  const { t } = useTranslation()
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
    <aside className="flex h-full w-64 flex-col gap-2 border-r border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
      <div className="px-2 pb-4">
        <Logo />
      </div>
      <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {t(roleMenuKey[role] ?? 'sidebar.customerMenu')}
      </p>
      <nav className="mt-1 flex-1 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to.endsWith('/dashboard')}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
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
                    'h-4 w-4',
                    isActive ? 'text-brand-600 dark:text-brand-300' : 'text-slate-400 group-hover:text-slate-500'
                  )}
                />
                {t(link.labelKey)}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-4 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 p-4 text-white shadow-soft">
        <p className="text-sm font-semibold">{t('sidebar.help')}</p>
        <p className="mt-1 text-xs text-brand-100">
          {t('sidebar.helpText')}
        </p>
        <a
          href="mailto:support@servicehub.app"
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-white underline-offset-2 hover:underline"
        >
          support@servicehub.app
        </a>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-300 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
      >
        <LogOut className="h-4 w-4 text-slate-400 group-hover:text-rose-500 dark:text-slate-500" />
        Log out
      </button>
    </aside>
  )
}

export default Sidebar
