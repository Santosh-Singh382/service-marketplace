// ProfileCard — large profile summary: banner, avatar, identity, badges and a
// grid of label/value details. Used by the customer & provider profile views.

import Card from './common/Card'
import Avatar from './common/Avatar'
import { cn } from '../utils'

const roleBadgeStyles = {
  customer: 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200',
  provider: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  admin: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
}

const verificationStyles = {
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  verified: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  rejected: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
}

const ProfileCard = ({
  profile = {},
  roleLabel = 'Member',
  details = [],
  actions,
  verificationLabel,
  bannerClassName = 'from-brand-500 to-brand-700',
}) => {
  return (
    <Card className="overflow-hidden p-0">
      <div className={cn('h-24 bg-gradient-to-br', bannerClassName)} />
      <div className="px-6 pb-6 sm:px-8 sm:pb-8">
        <div className="-mt-14 flex items-end justify-between gap-4">
          <Avatar
            name={profile.name}
            src={profile.photoURL}
            size="2xl"
            className="ring-4 ring-white dark:ring-slate-900"
          />
          <div className="mb-1 flex flex-wrap items-center gap-2">
            {verificationLabel && (
              <span
                className={cn(
                  'rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide',
                  verificationStyles[profile.verificationStatus] ?? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                )}
              >
                {verificationLabel}
              </span>
            )}
            <span
              className={cn(
                'rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide',
                roleBadgeStyles[profile.role] ?? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              )}
            >
              {roleLabel}
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold sm:text-2xl">{profile.name || 'Unnamed user'}</h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{profile.email || '—'}</p>
          </div>
          {actions}
        </div>

        {details.length > 0 && (
          <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {details.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </Card>
  )
}

export default ProfileCard
