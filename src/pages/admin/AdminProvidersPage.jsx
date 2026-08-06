// AdminProvidersPage — approve, reject and manage provider accounts.

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, ShieldAlert, Ban, Unlock, Eye, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import PageHeader from '../../components/admin/PageHeader'
import SearchBar from '../../components/SearchBar'
import FilterDropdown from '../../components/admin/FilterDropdown'
import DataTable from '../../components/admin/DataTable'
import StatusBadge from '../../components/admin/StatusBadge'
import Avatar from '../../components/common/Avatar'
import Card from '../../components/common/Card'
import { useAllUsers } from '../../hooks/useAllUsers'
import { setUserStatus, verifyProvider } from '../../services/userService'
import {
  ROLES,
  USER_STATUS,
  USER_STATUS_LABELS,
  VERIFICATION_STATUS,
  VERIFICATION_LABELS,
} from '../../constants'
import { formatDate } from '../../utils'

const VERIFICATION_TONES = {
  [VERIFICATION_STATUS.PENDING]: 'amber',
  [VERIFICATION_STATUS.APPROVED]: 'emerald',
  [VERIFICATION_STATUS.REJECTED]: 'rose',
}

const ACCOUNT_TONES = {
  [USER_STATUS.ACTIVE]: 'emerald',
  [USER_STATUS.BLOCKED]: 'rose',
}

const filterOptions = [
  { value: 'all', label: 'All verification' },
  { value: VERIFICATION_STATUS.PENDING, label: 'Pending' },
  { value: VERIFICATION_STATUS.APPROVED, label: 'Approved' },
  { value: VERIFICATION_STATUS.REJECTED, label: 'Rejected' },
]

const statusOptions = [
  { value: 'all', label: 'All accounts' },
  { value: USER_STATUS.ACTIVE, label: 'Active' },
  { value: USER_STATUS.BLOCKED, label: 'Blocked' },
]

const AdminProvidersPage = () => {
  const { users, loading, error, refetch } = useAllUsers()
  const [search, setSearch] = useState('')
  const [verifyFilter, setVerifyFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [actingOn, setActingOn] = useState(null)

  const providers = useMemo(() => users.filter((u) => u.role === ROLES.PROVIDER), [users])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return providers.filter((u) => {
      const verifyOk =
        verifyFilter === 'all' ||
        (verifyFilter === VERIFICATION_STATUS.APPROVED
          ? u.verificationStatus === 'approved' || u.verificationStatus === 'verified'
          : u.verificationStatus === verifyFilter)
      const statusOk = statusFilter === 'all' || u.status === statusFilter
      const searchOk =
        !term ||
        u.name?.toLowerCase().includes(term) ||
        u.email?.toLowerCase().includes(term) ||
        u.businessName?.toLowerCase().includes(term) ||
        u.category?.toLowerCase().includes(term)
      return verifyOk && statusOk && searchOk
    })
  }, [providers, search, verifyFilter, statusFilter])

  const handleVerify = async (user, status) => {
    setActingOn(user.id)
    try {
      await verifyProvider(user.id, status)
      toast.success(
        status === VERIFICATION_STATUS.APPROVED
          ? `${user.businessName || user.name} approved.`
          : `${user.businessName || user.name} rejected.`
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
    const next = user.status === USER_STATUS.BLOCKED ? USER_STATUS.ACTIVE : USER_STATUS.BLOCKED
    try {
      await setUserStatus(user.id, next)
      toast.success(
        next === USER_STATUS.BLOCKED
          ? `${user.name || 'Provider'} disabled.`
          : `${user.name || 'Provider'} enabled.`
      )
      refetch()
    } catch (err) {
      toast.error(err?.message || 'Failed to update account status.')
    } finally {
      setActingOn(null)
    }
  }

  const columns = [
    {
      key: 'provider',
      header: 'Provider',
      render: (u) => (
        <div className="flex items-center gap-3">
          <Avatar name={u.businessName || u.name || u.email} src={u.photoURL} size="md" />
          <div className="min-w-0">
            <p className="truncate font-medium">{u.businessName || u.name || 'Unnamed provider'}</p>
            <p className="truncate text-xs text-slate-500">{u.email || '—'}</p>
          </div>
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (u) => u.category || '—' },
    {
      key: 'verification',
      header: 'Verification',
      render: (u) => (
        <StatusBadge
          value={u.verificationStatus}
          label={VERIFICATION_LABELS[u.verificationStatus] ?? 'Pending'}
          tone={VERIFICATION_TONES[u.verificationStatus] ?? VERIFICATION_TONES[VERIFICATION_STATUS.PENDING]}
        />
      ),
    },
    {
      key: 'account',
      header: 'Account',
      render: (u) => (
        <StatusBadge
          value={u.status}
          label={u.status === USER_STATUS.BLOCKED ? 'Disabled' : USER_STATUS_LABELS[u.status] ?? 'Active'}
          tone={ACCOUNT_TONES[u.status] ?? 'emerald'}
        />
      ),
    },
    { key: 'joined', header: 'Joined', render: (u) => formatDate(u.createdAt) },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Providers"
        title="Provider management"
        subtitle="Approve, reject and moderate service provider accounts."
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search name, business, email, category…"
          className="lg:max-w-sm"
        />
        <div className="flex flex-wrap gap-3">
          <FilterDropdown
            label="Verification"
            options={filterOptions}
            value={verifyFilter}
            onChange={setVerifyFilter}
            className="w-full sm:w-44"
          />
          <FilterDropdown
            label="Account"
            options={statusOptions}
            value={statusFilter}
            onChange={setStatusFilter}
            className="w-full sm:w-40"
          />
        </div>
      </div>

      <Card className="p-0">
        <DataTable
          columns={columns}
          data={filtered}
          loading={loading}
          error={error}
          emptyTitle="No providers found"
          emptyDescription="Try a different search term or filter."
          emptyIcon={ShieldCheck}
          actions={(u) => {
            const isPending = u.verificationStatus === VERIFICATION_STATUS.PENDING || !u.verificationStatus
            const isRejected = u.verificationStatus === VERIFICATION_STATUS.REJECTED
            return (
              <>
                {isPending && (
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
                {isRejected && (
                  <button
                    type="button"
                    onClick={() => handleVerify(u, VERIFICATION_STATUS.APPROVED)}
                    disabled={actingOn === u.id}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 dark:text-emerald-300 dark:hover:bg-emerald-900/20"
                  >
                    <BadgeCheck className="h-3.5 w-3.5" /> Approve
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleToggleBlock(u)}
                  disabled={actingOn === u.id}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold disabled:opacity-50 ${
                    u.status === USER_STATUS.BLOCKED
                      ? 'text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-900/20'
                      : 'text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-900/20'
                  }`}
                >
                  {u.status === USER_STATUS.BLOCKED ? (
                    <>
                      <Unlock className="h-3.5 w-3.5" /> Enable
                    </>
                  ) : (
                    <>
                      <Ban className="h-3.5 w-3.5" /> Disable
                    </>
                  )}
                </button>
                <Link
                  to={`/admin/providers/${u.id}`}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Eye className="h-3.5 w-3.5" /> View
                </Link>
              </>
            )
          }}
        />
      </Card>
    </div>
  )
}

export default AdminProvidersPage
