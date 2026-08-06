// AdminUsersPage — manage every user in Firestore: filter, search, view, delete.

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  Eye,
  BadgeCheck,
  Ban,
  Unlock,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { useAllUsers } from '../../hooks/useAllUsers'
import { deleteUserById, setUserStatus, verifyProvider } from '../../services/userService'
import { deleteFile } from '../../services/uploadService'
import {
  ROLES,
  USER_STATUS,
  VERIFICATION_LABELS,
  VERIFICATION_STATUS,
} from '../../constants'
import PageHeader from '../../components/admin/PageHeader'
import SearchBar from '../../components/SearchBar'
import DataTable from '../../components/admin/DataTable'
import ConfirmationModal from '../../components/admin/ConfirmationModal'
import Avatar from '../../components/common/Avatar'
import Card from '../../components/common/Card'
import { cn, formatDate } from '../../utils'

const roleStyles = {
  [ROLES.ADMIN]: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  [ROLES.PROVIDER]: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  [ROLES.CUSTOMER]: 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300',
}

const verificationStyles = {
  [VERIFICATION_STATUS.PENDING]: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  [VERIFICATION_STATUS.APPROVED]: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  [VERIFICATION_STATUS.REJECTED]: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
}

const roleFilterOptions = [
  { value: 'all', label: 'All' },
  { value: ROLES.CUSTOMER, label: 'Customers' },
  { value: ROLES.PROVIDER, label: 'Providers' },
  { value: ROLES.ADMIN, label: 'Admins' },
]

const AdminUsersPage = () => {
  const { user: currentUser } = useAuth()
  const { users, loading, error, refetch } = useAllUsers()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [deleting, setDeleting] = useState(null)
  const [actingOn, setActingOn] = useState(null)

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return users.filter((u) => {
      const roleOk = roleFilter === 'all' || u.role === roleFilter
      const searchOk =
        !term ||
        u.name?.toLowerCase().includes(term) ||
        u.email?.toLowerCase().includes(term) ||
        u.businessName?.toLowerCase().includes(term)
      return roleOk && searchOk
    })
  }, [users, search, roleFilter])

  const handleDelete = async () => {
    if (!deleting) return
    try {
      // Best-effort cleanup of the user's stored image.
      if (deleting.photoURL) await deleteFile(deleting.photoURL).catch(() => {})
      await deleteUserById(deleting.id)
      toast.success(`Deleted ${deleting.name || 'user'}.`)
      setDeleting(null)
      refetch()
    } catch (err) {
      toast.error(err?.message || 'Failed to delete user.')
    }
  }

  const handleVerify = async (user, status) => {
    setActingOn(user.id)
    try {
      await verifyProvider(user.id, status)
      toast.success(
        status === VERIFICATION_STATUS.APPROVED
          ? `${user.businessName || user.name} verified.`
          : 'Verification rejected.'
      )
      refetch()
    } catch (err) {
      toast.error(err?.message || 'Failed to update verification status.')
    } finally {
      setActingOn(null)
    }
  }

  const handleToggleBlock = async (user) => {
    setActingOn(user.id)
    const nextStatus = user.status === USER_STATUS.BLOCKED ? USER_STATUS.ACTIVE : USER_STATUS.BLOCKED
    try {
      await setUserStatus(user.id, nextStatus)
      toast.success(
        nextStatus === USER_STATUS.BLOCKED
          ? `${user.name || 'User'} blocked.`
          : `${user.name || 'User'} unblocked.`
      )
      refetch()
    } catch (err) {
      toast.error(err?.message || 'Failed to update user status.')
    } finally {
      setActingOn(null)
    }
  }

  const columns = [
    {
      key: 'user',
      header: 'User',
      render: (u) => {
        const isSelf = u.id === currentUser?.uid
        return (
          <div className="flex items-center gap-3">
            <Avatar name={u.name || u.email} src={u.photoURL} size="md" />
            <div className="min-w-0">
              <p className="truncate font-medium">
                {u.name || 'Unnamed user'}
                {isSelf && (
                  <span className="ml-2 text-[10px] font-semibold uppercase text-brand-600 dark:text-brand-300">
                    You
                  </span>
                )}
              </p>
              <p className="truncate text-xs text-slate-500">{u.email || '—'}</p>
            </div>
          </div>
        )
      },
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <div className="space-y-1">
          <span className={cn('inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase', roleStyles[u.role] ?? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300')}>
            {u.role || '—'}
          </span>
          {u.status === USER_STATUS.BLOCKED && (
            <span className="inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase text-rose-600 dark:text-rose-300">
              Blocked
            </span>
          )}
          {u.role === ROLES.PROVIDER && u.verificationStatus && (
            <span className={cn('inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize', verificationStyles[u.verificationStatus])}>
              {VERIFICATION_LABELS[u.verificationStatus]}
            </span>
          )}
        </div>
      ),
    },
    { key: 'city', header: 'City', render: (u) => u.city || '—' },
    { key: 'joined', header: 'Joined', render: (u) => formatDate(u.createdAt) },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Users"
        title="Manage users"
        subtitle="View and manage every account on ServiceHub."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search name, email, business…"
          className="sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-2">
          {roleFilterOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRoleFilter(opt.value)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
                roleFilter === opt.value
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <Card className="p-0">
        <DataTable
          columns={columns}
          data={filtered}
          loading={loading}
          error={error}
          emptyTitle="No users found"
          emptyDescription="Try a different search term or role filter."
          emptyIcon={Users}
          actions={(u) => {
            const isSelf = u.id === currentUser?.uid
            return (
              <>
                {u.role === ROLES.PROVIDER &&
                  u.verificationStatus === VERIFICATION_STATUS.PENDING && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleVerify(u, VERIFICATION_STATUS.APPROVED)}
                        disabled={actingOn === u.id}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 dark:text-emerald-300 dark:hover:bg-emerald-900/20"
                      >
                        <BadgeCheck className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVerify(u, VERIFICATION_STATUS.REJECTED)}
                        disabled={actingOn === u.id}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-900/20"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  )}
                {!isSelf && (
                  <button
                    type="button"
                    onClick={() => handleToggleBlock(u)}
                    disabled={actingOn === u.id}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold disabled:opacity-50',
                      u.status === USER_STATUS.BLOCKED
                        ? 'text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-900/20'
                        : 'text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-900/20'
                    )}
                  >
                    {u.status === USER_STATUS.BLOCKED ? (
                      <>
                        <Unlock className="h-3.5 w-3.5" /> Unblock
                      </>
                    ) : (
                      <>
                        <Ban className="h-3.5 w-3.5" /> Block
                      </>
                    )}
                  </button>
                )}
                <Link
                  to={
                    u.role === ROLES.PROVIDER
                      ? `/admin/providers/${u.id}`
                      : `/admin/customers/${u.id}`
                  }
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Eye className="h-3.5 w-3.5" /> View
                </Link>
                <button
                  type="button"
                  disabled={isSelf}
                  onClick={() => setDeleting(u)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40 dark:text-rose-400 dark:hover:bg-rose-900/20"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </>
            )
          }}
        />
      </Card>

      {/* Delete confirmation */}
      <ConfirmationModal
        open={!!deleting}
        title="Delete this user?"
        description={
          <>
            This permanently removes the Firestore profile for{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {deleting?.name || deleting?.email || 'this user'}
            </span>
            . This action cannot be undone.
          </>
        }
        confirmLabel="Delete user"
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}

export default AdminUsersPage
