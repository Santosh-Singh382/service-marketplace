// ProfileCard — page hero for admin detail screens: large avatar, name,
// contact line, status badges and a slot for header actions.

import Card from '../common/Card'
import Avatar from '../common/Avatar'

/**
 * @param {{
 *   name?: string,
 *   email?: string,
 *   src?: string,
 *   badges?: React.ReactNode,
 *   actions?: React.ReactNode,
 *   className?: string,
 * }} props
 */
const ProfileCard = ({ name, email, src, badges, actions, className = '' }) => {
  return (
    <Card className={`h-auto min-h-fit overflow-visible p-6 ${className}`}>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={name || email} src={src} size="xl" className="shrink-0" />
          <div className="min-w-0">
            <h2 className="break-words text-xl font-bold leading-snug text-slate-900 dark:text-white">
              {name || 'Unnamed user'}
            </h2>
            {email && (
              <p className="break-words text-sm text-slate-500 dark:text-slate-400">{email}</p>
            )}
            {badges && <div className="mt-2 flex flex-wrap items-center gap-2">{badges}</div>}
          </div>
        </div>
        {actions && (
          <div className="flex flex-wrap items-center gap-2 lg:shrink-0">{actions}</div>
        )}
      </div>
    </Card>
  )
}

export default ProfileCard
