import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getGroupExpenses, getGroupMembers, getGroupSettlements, getMyGroups } from '../lib/api'
import { computeBalances } from '../lib/balances'
import { formatMoney } from '../lib/format'
import type { Group } from '../lib/types'
import { Avatar, BalancePill, EmptyState, Spinner } from '../components/ui'
import { ChevronRight, GroupIcon, PlusIcon, ReceiptIcon } from '../components/icons'

interface GroupSummary {
  group: Group
  myNet: number
  memberCount: number
}

export default function Dashboard() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [summaries, setSummaries] = useState<GroupSummary[]>([])

  useEffect(() => {
    if (!user) return
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const groups = await getMyGroups(user.id)
        const results = await Promise.all(
          groups.map(async (group) => {
            const [members, expenses, settlements] = await Promise.all([
              getGroupMembers(group.id),
              getGroupExpenses(group.id),
              getGroupSettlements(group.id)
            ])
            const balances = computeBalances(
              members.map((m) => m.user_id),
              expenses,
              settlements
            )
            return {
              group,
              myNet: balances.get(user.id) ?? 0,
              memberCount: members.length
            } satisfies GroupSummary
          })
        )
        if (!cancelled) setSummaries(results)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [user])

  const totalOwed = summaries.reduce((s, g) => s + Math.max(0, g.myNet), 0)
  const totalOwe = summaries.reduce((s, g) => s + Math.max(0, -g.myNet), 0)
  const net = totalOwed - totalOwe

  return (
    <div>
      <header className="safe-top bg-gradient-to-b from-brand-500 to-brand-600 px-5 pb-8 pt-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-brand-50">Hi {profile?.full_name?.split(' ')[0] ?? 'there'} 👋</p>
            <h1 className="text-2xl font-extrabold">Dashboard</h1>
          </div>
          <Avatar profile={profile} size={44} />
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
            <p className="text-xs font-semibold text-brand-50">You are owed</p>
            <p className="mt-1 text-xl font-extrabold">{formatMoney(totalOwed)}</p>
          </div>
          <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
            <p className="text-xs font-semibold text-brand-50">You owe</p>
            <p className="mt-1 text-xl font-extrabold">{formatMoney(totalOwe)}</p>
          </div>
        </div>
        <p className="mt-3 text-center text-sm text-brand-50">
          {Math.abs(net) < 0.005
            ? 'You are all settled up 🎉'
            : net > 0
              ? `Overall, you are owed ${formatMoney(net)}`
              : `Overall, you owe ${formatMoney(net)}`}
        </p>
      </header>

      <section className="-mt-4 rounded-t-3xl bg-[#f4f6f8] px-5 pt-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">Your groups</h2>
          <button
            onClick={() => navigate('/expense/new')}
            className="flex items-center gap-1 text-sm font-bold text-brand-600"
          >
            <PlusIcon width={18} height={18} /> Add expense
          </button>
        </div>

        {loading ? (
          <Spinner className="py-16" />
        ) : summaries.length === 0 ? (
          <EmptyState
            icon={<GroupIcon width={56} height={56} />}
            title="No groups yet"
            subtitle="Create a group to start splitting expenses with friends."
            action={
              <Link to="/groups" className="btn-primary">
                <PlusIcon width={18} height={18} /> Create a group
              </Link>
            }
          />
        ) : (
          <ul className="space-y-3 pb-4">
            {summaries.map(({ group, myNet, memberCount }) => (
              <li key={group.id}>
                <Link
                  to={`/groups/${group.id}`}
                  className="card flex items-center gap-3 p-4 active:scale-[0.99]"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-2xl">
                    {group.emoji ?? '🧾'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-ink">{group.name}</p>
                    <p className="text-xs text-muted">{memberCount} members</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <BalancePill net={myNet} />
                    <ChevronRight width={18} height={18} className="text-gray-300" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {!loading && summaries.length > 0 && (
          <div className="flex items-center justify-center gap-2 pb-6 text-sm text-muted">
            <ReceiptIcon width={16} height={16} /> Tap a group to view and add expenses
          </div>
        )}
      </section>
    </div>
  )
}
