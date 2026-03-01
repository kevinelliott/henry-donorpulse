'use client'

import { calculateDonorHealth, getGradeColor } from '@/lib/intelligence'

interface Donation {
  id: string
  amount: number
  date: string
  campaign?: string | null
  method: string
  recurring: boolean
  donor_id: string
}

interface Donor {
  id: string
  first_name: string
  last_name: string
  first_gift_date: string | null
  donations: Donation[]
}

interface Props {
  donors: Donor[]
  donations: Donation[]
}

export default function Overview({ donors, donations }: Props) {
  const totalDonors = donors.length
  const totalRaised = donations.reduce((s, d) => s + Number(d.amount), 0)
  const avgGift = donations.length > 0 ? totalRaised / donations.length : 0

  // Health distribution
  const healthMap: Record<string, number> = { A: 0, B: 0, C: 0, D: 0, F: 0 }
  let revenueAtRisk = 0
  donors.forEach(donor => {
    const h = calculateDonorHealth(donor.donations)
    healthMap[h.grade]++
    if (h.churnRisk === 'High' || h.churnRisk === 'Critical') {
      revenueAtRisk += h.totalGiven / Math.max(1, (new Date().getFullYear() - (donor.first_gift_date ? new Date(donor.first_gift_date).getFullYear() : new Date().getFullYear()) + 1))
    }
  })

  // Retention rate (simple: donors who gave this year / donors who gave last year)
  const currentYear = new Date().getFullYear()
  const lastYear = currentYear - 1
  const gaveLastYear = new Set(donations.filter(d => new Date(d.date).getFullYear() === lastYear).map(d => d.donor_id))
  const gaveThisYear = new Set(donations.filter(d => new Date(d.date).getFullYear() === currentYear).map(d => d.donor_id))
  const retained = [...gaveLastYear].filter(id => gaveThisYear.has(id)).length
  const retentionRate = gaveLastYear.size > 0 ? Math.round((retained / gaveLastYear.size) * 100) : 0

  const recentDonations = [...donations]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 8)

  const donorMap = Object.fromEntries(donors.map(d => [d.id, d]))

  return (
    <div className="space-y-6">
      {/* Revenue at Risk Banner */}
      {revenueAtRisk > 0 && (
        <div className="bg-red-900/40 border border-red-700 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-red-400 font-semibold text-sm uppercase tracking-wide">⚠️ Revenue at Risk</div>
            <div className="text-white text-2xl font-bold mt-1">${revenueAtRisk.toLocaleString('en-US', { maximumFractionDigits: 0 })}</div>
            <div className="text-red-300 text-sm mt-0.5">Annual giving from High/Critical risk donors</div>
          </div>
          <div className="text-red-400 text-5xl opacity-30">⚡</div>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Donors', value: totalDonors.toString(), icon: '👥', color: 'indigo' },
          { label: 'Total Raised', value: `$${totalRaised.toLocaleString('en-US', { maximumFractionDigits: 0 })}`, icon: '💰', color: 'emerald' },
          { label: 'Avg Gift', value: `$${avgGift.toLocaleString('en-US', { maximumFractionDigits: 0 })}`, icon: '🎁', color: 'blue' },
          { label: 'Retention Rate', value: `${retentionRate}%`, icon: '📈', color: retentionRate >= 45 ? 'emerald' : 'orange' },
        ].map(m => (
          <div key={m.label} className="bg-slate-800 rounded-xl p-4 border border-slate-700">
            <div className="text-2xl mb-2">{m.icon}</div>
            <div className="text-2xl font-bold text-white">{m.value}</div>
            <div className="text-sm text-slate-400 mt-1">{m.label}</div>
          </div>
        ))}
      </div>

      {/* Health Distribution */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <h3 className="text-white font-semibold mb-4">Donor Health Distribution</h3>
        <div className="grid grid-cols-5 gap-3">
          {(['A', 'B', 'C', 'D', 'F'] as const).map(grade => (
            <div key={grade} className="text-center">
              <div className={`text-2xl font-bold rounded-lg py-3 ${getGradeColor(grade)}`}>{healthMap[grade]}</div>
              <div className="text-xs text-slate-400 mt-1">Grade {grade}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Donations */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="p-4 border-b border-slate-700">
          <h3 className="text-white font-semibold">Recent Donations</h3>
        </div>
        {recentDonations.length === 0 ? (
          <div className="p-8 text-center text-slate-500">No donations yet. Record your first gift!</div>
        ) : (
          <div className="divide-y divide-slate-700">
            {recentDonations.map(d => {
              const donor = donorMap[d.donor_id]
              return (
                <div key={d.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <div className="text-white text-sm font-medium">
                      {donor ? `${donor.first_name} ${donor.last_name}` : 'Unknown'}
                    </div>
                    <div className="text-slate-400 text-xs">
                      {new Date(d.date).toLocaleDateString()} {d.campaign && `· ${d.campaign}`}
                    </div>
                  </div>
                  <div className="text-emerald-400 font-semibold">${Number(d.amount).toFixed(2)}</div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
