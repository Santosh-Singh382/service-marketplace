// ReferralsPage — invite friends with your referral code and track the
// rewards. Friends can also enter a code to claim their welcome bonus.

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Copy, Gift, PartyPopper, Users } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import LoadingSpinner from '../../components/LoadingSpinner'
import {
  claimReferral,
  getReferralStats,
} from '../../services/referralService'
import { REFERRAL_REWARDS } from '../../constants'
import { formatCurrency } from '../../utils'

const ReferralsPage = () => {
  const { profile } = useAuth()
  const { t } = useTranslation()
  const uid = profile?.id
  const [stats, setStats] = useState({ code: '', totalReferrals: 0, rewardTotal: 0 })
  const [loading, setLoading] = useState(true)
  const [codeInput, setCodeInput] = useState('')
  const [claiming, setClaiming] = useState(false)

  useEffect(() => {
    if (!uid) {
      setLoading(false)
      return undefined
    }
    getReferralStats(uid)
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [uid])

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(stats.code)
      toast.success(t('referrals.codeCopied'))
    } catch {
      toast.error(t('referrals.copyFailed'))
    }
  }

  const share = async () => {
    const text = t('referrals.shareText', {
      code: stats.code,
      amount: formatCurrency(REFERRAL_REWARDS.FRIEND),
    })
    if (navigator.share) {
      try {
        await navigator.share({ title: 'ServiceHub referral', text })
        return
      } catch {
        /* user dismissed the share sheet */
      }
    }
    try {
      await navigator.clipboard.writeText(text)
      toast.success(t('referrals.inviteCopied'))
    } catch {
      toast.error(t('referrals.shareFailed'))
    }
  }

  const handleClaim = async () => {
    if (!codeInput.trim()) {
      toast.error(t('referrals.enterCode'))
      return
    }
    setClaiming(true)
    try {
      await claimReferral({ code: codeInput, friendId: uid })
      toast.success(
        t('referrals.claimed', { amount: formatCurrency(REFERRAL_REWARDS.FRIEND) })
      )
      setCodeInput('')
      const next = await getReferralStats(uid)
      setStats(next)
    } catch (error) {
      toast.error(error?.message || t('referrals.claimFailed'))
    } finally {
      setClaiming(false)
    }
  }

  if (loading) return <LoadingSpinner label={t('referrals.loading')} />

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
            <Gift className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">{t('referrals.title')}</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {t('referrals.subtitle')}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t('referrals.totalReferrals')}</p>
          <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">{stats.totalReferrals}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t('referrals.rewardsEarned')}</p>
          <p className="mt-1 text-3xl font-bold text-brand-600 dark:text-brand-300">
            {formatCurrency(stats.rewardTotal)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{t('referrals.rewardPerFriend')}</p>
          <p className="mt-1 text-3xl font-bold text-emerald-600 dark:text-emerald-300">
            {formatCurrency(REFERRAL_REWARDS.REFERRER)}
          </p>
        </Card>
      </div>

      {/* Invite card */}
      <Card className="p-6">
        <div className="flex items-start gap-2">
          <PartyPopper className="mt-0.5 h-5 w-5 text-brand-600 dark:text-brand-300" />
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t('referrals.yourCode')}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t('referrals.shareHint', { amount: formatCurrency(REFERRAL_REWARDS.FRIEND) })}
            </p>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <code className="flex-1 rounded-xl border-2 border-dashed border-brand-300 bg-brand-50 px-4 py-3 text-center font-mono text-xl font-bold tracking-widest text-brand-700 dark:border-brand-700 dark:bg-brand-900/20 dark:text-brand-200">
            {stats.code}
          </code>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={copyCode} leftIcon={<Copy className="h-4 w-4" />}>
              {t('common.copy')}
            </Button>
            <Button onClick={share} leftIcon={<Users className="h-4 w-4" />}>
              {t('referrals.share')}
            </Button>
          </div>
        </div>
      </Card>

      {/* Claim card */}
      <Card className="p-6">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t('referrals.haveCode')}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t('referrals.claimHint', { amount: formatCurrency(REFERRAL_REWARDS.FRIEND) })}
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Input
            className="flex-1"
            placeholder={t('referrals.codePlaceholder')}
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
          />
          <Button loading={claiming} onClick={handleClaim} leftIcon={<Gift className="h-4 w-4" />}>
            {t('referrals.claimBonus')}
          </Button>
        </div>
      </Card>
    </div>
  )
}

export default ReferralsPage
