// DashboardHeader — top bar inside the dashboard layout (mobile menu trigger,
// desktop sidebar collapse toggle + user info).

import { Menu, PanelLeft, PanelLeftClose, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import Avatar from '../common/Avatar'
import LanguageSwitcher from '../common/LanguageSwitcher'
import ThemeToggle from './ThemeToggle'
import NotificationsBell from '../notifications/NotificationsBell'
import { ROLES } from '../../constants'

const roleLabelKey = {
  [ROLES.CUSTOMER]: 'header.customer',
  [ROLES.PROVIDER]: 'header.provider',
  [ROLES.ADMIN]: 'header.admin',
}

const DashboardHeader = ({ onMenuClick, onCollapseToggle, sidebarCollapsed = false }) => {
  const { profile, role, logout } = useAuth()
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
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-950/80">
      <div className="flex items-center gap-3">
        {onCollapseToggle ? (
          <button
            type="button"
            onClick={onCollapseToggle}
            className="hidden h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 lg:inline-flex dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {t(roleLabelKey[role] ?? 'header.customer')}
          </p>
          <h1 className="text-sm font-semibold text-slate-900 sm:text-base dark:text-white">
            {t('header.welcome')}, {profile?.name?.split(' ')[0] || 'there'} 👋
          </h1>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <NotificationsBell />
        <LanguageSwitcher compact />
        <ThemeToggle />
        <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 dark:border-slate-700 dark:bg-slate-900">
          <Avatar name={profile?.name} src={profile?.photoURL} size="sm" />
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold leading-tight">{profile?.name || 'User'}</p>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">{role}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
          aria-label="Log out"
          title="Log out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  )
}

export default DashboardHeader
