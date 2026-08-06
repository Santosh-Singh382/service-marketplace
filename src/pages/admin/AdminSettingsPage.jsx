// AdminSettingsPage — platform settings (name, tagline, support email) plus a
// live overview of platform metrics. Settings persist to the `settings` doc.

import { useEffect, useState } from 'react'
import { Save, UserRound, Settings as SettingsIcon, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import PageHeader from '../../components/admin/PageHeader'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Avatar from '../../components/common/Avatar'
import { useAuth } from '../../context/AuthContext'
import { getPlatformSettings, savePlatformSettings } from '../../services/adminService'
import { useRealtimeCollection } from '../../hooks/useRealtimeCollection'
import { useAllUsers } from '../../hooks/useAllUsers'
import { COLLECTIONS } from '../../constants'
import { cn, formatDate } from '../../utils'

const AdminSettingsPage = () => {
  const { profile } = useAuth()
  const { users, loading: usersLoading } = useAllUsers()
  const { docs: services, loading: servicesLoading } = useRealtimeCollection({ collection: COLLECTIONS.SERVICES })
  const { docs: bookings, loading: bookingsLoading } = useRealtimeCollection({ collection: COLLECTIONS.BOOKINGS })

  const [form, setForm] = useState({ siteName: '', tagline: '', supportEmail: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let mounted = true
    getPlatformSettings()
      .then((settings) => {
        if (!mounted) return
        setForm({
          siteName: settings.siteName ?? '',
          tagline: settings.tagline ?? '',
          supportEmail: settings.supportEmail ?? '',
        })
      })
      .catch(() => {})
    return () => {
      mounted = false
    }
  }, [])

  const handleSave = async () => {
    if (!form.siteName?.trim()) {
      toast.error('Site name is required.')
      return
    }
    if (!form.supportEmail?.trim()) {
      toast.error('Support email is required.')
      return
    }
    setSaving(true)
    try {
      await savePlatformSettings({
        siteName: form.siteName.trim(),
        tagline: form.tagline.trim(),
        supportEmail: form.supportEmail.trim(),
      })
      toast.success('Settings saved.')
    } catch (err) {
      toast.error(err?.message || 'Failed to save settings.')
    } finally {
      setSaving(false)
    }
  }

  const overview = [
    { label: 'Total users', value: users.length, loading: usersLoading },
    { label: 'Total services', value: services.length, loading: servicesLoading },
    { label: 'Total bookings', value: bookings.length, loading: bookingsLoading },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Settings"
        title="Platform settings"
        subtitle="Configure marketplace details shown across the app."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
                <SettingsIcon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold">General</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Public identity and contact details.</p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Site name</label>
                <input
                  className="input-field"
                  value={form.siteName}
                  onChange={(e) => setForm((f) => ({ ...f, siteName: e.target.value }))}
                  placeholder="ServiceHub"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Tagline</label>
                <input
                  className="input-field"
                  value={form.tagline}
                  onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
                  placeholder="Local services, booked in minutes."
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">Support email</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    className="input-field pl-10"
                    value={form.supportEmail}
                    onChange={(e) => setForm((f) => ({ ...f, supportEmail: e.target.value }))}
                    placeholder="support@servicehub.app"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleSave} loading={saving} leftIcon={<Save className="h-4 w-4" />}>
                  Save settings
                </Button>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300">
                <UserRound className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold">Admin account</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">The account currently signed in.</p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-slate-50 p-4 sm:flex-row sm:items-center dark:bg-slate-800/40">
              <Avatar name={profile?.name} src={profile?.photoURL} size="lg" />
              <div className="min-w-0">
                <p className="text-base font-semibold">{profile?.name || 'Admin'}</p>
                <p className="truncate text-sm text-slate-500">{profile?.email || '—'}</p>
                <p className="mt-0.5 text-xs text-slate-400">Joined {formatDate(profile?.createdAt)}</p>
              </div>
            </div>
          </Card>
        </div>

        <Card>
          <h3 className="text-base font-semibold">Platform overview</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">Live snapshot of marketplace data.</p>
          <div className="mt-5 space-y-3">
            {overview.map((item) => (
              <div
                key={item.label}
                className={cn(
                  'flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/40'
                )}
              >
                <span className="text-sm text-slate-600 dark:text-slate-300">{item.label}</span>
                {item.loading ? (
                  <span className="h-4 w-10 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
                ) : (
                  <span className="text-lg font-bold text-slate-900 dark:text-white">{item.value}</span>
                )}
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            This panel stores platform preferences in the <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">settings</code> collection.
          </p>
        </Card>
      </div>
    </div>
  )
}

export default AdminSettingsPage
