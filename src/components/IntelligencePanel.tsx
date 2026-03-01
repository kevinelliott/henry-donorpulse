'use client'

import { calculateDonorHealth, calculateRetentionRates, getRiskColor } from '@/lib/intelligence'

interface Donation {
  id: string; amount: number; date: string; campaign?: string | null; method: string; recurring: boolean; donor_id: string
}
interface Donor {
  id: string; first_name: string; last_name: string; email: string | null
  first_gift_date: string | null; donations: Donation[]
}

interface Props {
  donors: Donor[]
}

export default function IntelligencePanel({ donors }: Props) {
  const now = new Date()
  const currentYear = now.getFullYear()
  const lastYear = currentYear - 1

  // Compute health for all donors
  const donorHealth = donors.map(d => ({ donor: d, health: calculateDonorHealth(d.donations) }))

  // Retention rates
  const retention = calculateRetentionRates(
    donors.map(d => ({ id: d.id, first_gift_date: d.first_gift_date, donations: d.donations }))
  )

  // Revenue at risk
  const atRiskDonors = donorHealth
    .filter(({ health }) => health.churnRisk === 'High' || health.churnRisk === 'Critical')
    .sort((a, b) => b.health.totalGiven - a.health.totalGiven)

  const revenueAtRisk = atRiskDonors.reduce((s, { donor, health }) => {
    const years = Math.max(1, currentYear - (donor.first_gift_date ? new Date(donor.first_gift_date).getFullYear() : currentYear) + 1)
    return s + health.totalGiven / years
  }, 0)

  // LYBUNT: gave last year but not this year
  const lybunt = donors.filter(d => {
    const gaveLastYear = d.donations.some(don => new Date(don.date).getFullYear() === lastYear)
    const gaveThisYear = d.donations.some(don => new Date(don.date).getFullYear() === currentYear)
    return gaveLastYear && !gaveThisYear
  }).map(d => {
    const health = calculateDonorHealth(d.donations)
    return { donor: d, health }
  }).sort((a, b) => b.health.totalGiven - a.health.totalGiven)

  // Churn risk distribution
  const riskCounts = { Low: 0, Medium: 0, High: 0, Critical: 0 }
  donorHealth.forEach(({ health }) => riskCounts[health.churnRisk]++)
  const total = donors.length || 1

  // Lapsed donors (12+ months, no gift in 365 days)
  const lapsed = donorHealth
    .filter(({ health }) => health.daysSinceLastGift >= 365 && health.daysSinceLastGift < 9999)
    .sort((a, b) => b.health.totalGiven - a.health.totalGiven)
    .slice(0, 10)

  // Declining donors (avg gift dropped >20%)
  const declining = donorHealth
    .filter(({ health }) => health.trend === '↓')
    .sort((a, b) => b.health.totalGiven - a.health.totalGiven)

  const RetentionBar = ({ rate, label, count }: { rate: number; label: string; count: number }) => (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-slate-300">{label}</span>
        <span className={rate >= 45 ? 'text-emerald-400 font-semibold' : 'text-orange-400 font-semibold'}>{rate}%</span>
      </div>
      <div className="bg-slate-700 rounded-full h-3 overflow-hidden">
        <div className={`h-3 rounded-full transition-all ${rate >= 45 ? 'bg-emerald-500' : 'bg-orange-500'}`}
          style={{ width: `${Math.min(100, rate)}%` }} />
      </div>
      <div className="text-xs text-slate-500 mt-0.5">{count} donor{count !== 1 ? 's' : ''} in cohort</div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Retention Rates */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold">Retention Rates</h3>
          <span className="text-xs text-slate-500">National benchmark: 45%</span>
        </div>
        <div className="space-y-4">
          <RetentionBar rate={retention.firstTimeRetentionRate} label="First-Time Donor Retention" count={retention.firstTimersLastYear} />
          <RetentionBar rate={retention.repeatRetentionRate} label="Repeat Donor Retention" count={retention.repeatDonorsLastYear} />
          <RetentionBar rate={retention.overallRetentionRate} label="Overall Retention (YoY)" count={retention.allLastYear} />
        </div>
        <div className="mt-4 p-3 bg-slate-900 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-slate-400 rounded-full" />
            <span className="text-xs text-slate-400">National avg: 45% · Below average = donors slipping away unnoticed</span>
          </div>
        </div>
      </div>

      {/* Revenue at Risk */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold">Revenue at Risk</h3>
          <div className="text-red-400 font-bold text-xl">${revenueAtRisk.toLocaleString('en-US', { maximumFractionDigits: 0 })}</div>
        </div>
        <p className="text-slate-400 text-sm mb-4">
          Est. annual giving from {atRiskDonors.length} High/Critical risk donor{atRiskDonors.length !== 1 ? 's' : ''}. Act now before they lapse.
        </p>
        {atRiskDonors.length === 0 ? (
          <div className="text-emerald-400 text-sm">✓ No high-risk donors right now. Great retention!</div>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {atRiskDonors.slice(0, 8).map(({ donor, health }) => (
              <div key={donor.id} className="flex items-center justify-between bg-slate-900 rounded-lg px-3 py-2">
                <div>
                  <div className="text-white text-sm">{donor.first_name} {donor.last_name}</div>
                  <div className="text-xs text-slate-500">{health.daysSinceLastGift}d since last gift</div>
                </div>
                <div className="text-right">
                  <div className={`text-xs font-semibold ${getRiskColor(health.churnRisk)}`}>{health.churnRisk}</div>
                  <div className="text-white text-sm font-semibold">${health.totalGiven.toFixed(0)}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* LYBUNT */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-white font-semibold">LYBUNT List</h3>
            <p className="text-xs text-slate-500 mt-0.5">Last Year But Unfortunately Not This Year</p>
          </div>
          <span className="bg-orange-900/50 text-orange-400 text-xs font-semibold px-2.5 py-1 rounded-full">
            {lybunt.length} donors
          </span>
        </div>
        {lybunt.length === 0 ? (
          <div className="text-emerald-400 text-sm">✓ All prior-year donors have given again this year!</div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {lybunt.map(({ donor, health }) => (
              <div key={donor.id} className="flex items-center justify-between bg-slate-900 rounded-lg px-3 py-2">
                <div>
                  <div className="text-white text-sm">{donor.first_name} {donor.last_name}</div>
                  {donor.email && <div className="text-xs text-slate-500">{donor.email}</div>}
                </div>
                <div className="text-right">
                  <div className="text-white text-sm font-semibold">${health.totalGiven.toFixed(0)} LTV</div>
                  <div className="text-xs text-orange-400">Reach out!</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Churn Risk Distribution */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <h3 className="text-white font-semibold mb-4">Churn Risk Distribution</h3>
        <div className="space-y-3">
          {([
            { risk: 'Low', color: 'bg-emerald-500', textColor: 'text-emerald-400' },
            { risk: 'Medium', color: 'bg-yellow-500', textColor: 'text-yellow-400' },
            { risk: 'High', color: 'bg-orange-500', textColor: 'text-orange-400' },
            { risk: 'Critical', color: 'bg-red-600', textColor: 'text-red-400' },
          ] as const).map(({ risk, color, textColor }) => {
            const count = riskCounts[risk]
            const pct = Math.round((count / total) * 100)
            return (
              <div key={risk}>
                <div className="flex justify-between text-sm mb-1">
                  <span className={textColor}>{risk}</span>
                  <span className="text-slate-300">{count} donors ({pct}%)</span>
                </div>
                <div className="bg-slate-700 rounded-full h-2.5 overflow-hidden">
                  <div className={`h-2.5 rounded-full ${color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Lapsed Donor Recovery */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <h3 className="text-white font-semibold mb-1">Lapsed Donor Recovery</h3>
        <p className="text-xs text-slate-500 mb-4">Donors who haven&apos;t given in 12+ months, sorted by lifetime value</p>
        {lapsed.length === 0 ? (
          <div className="text-emerald-400 text-sm">✓ No lapsed donors. Excellent retention!</div>
        ) : (
          <div className="space-y-2">
            {lapsed.map(({ donor, health }, i) => (
              <div key={donor.id} className="bg-slate-900 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-white text-sm font-medium">{donor.first_name} {donor.last_name}</div>
                    {donor.email && <div className="text-xs text-slate-500">{donor.email}</div>}
                  </div>
                  <div className="text-right">
                    <div className="text-white text-sm font-semibold">${health.totalGiven.toFixed(0)}</div>
                    <div className="text-xs text-slate-500">{health.daysSinceLastGift}d lapsed</div>
                  </div>
                </div>
                <div className="mt-2 text-xs text-indigo-400">
                  💡 Suggested: {i < 3 ? 'Personal phone call' : health.totalGiven > 500 ? 'Handwritten note + call' : 'Email reactivation sequence'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Declining Donors */}
      {declining.length > 0 && (
        <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
          <h3 className="text-white font-semibold mb-1">Declining Giving Trend ↓</h3>
          <p className="text-xs text-slate-500 mb-4">Donors whose recent gifts are less than their historical average</p>
          <div className="space-y-2">
            {declining.slice(0, 8).map(({ donor, health }) => (
              <div key={donor.id} className="flex items-center justify-between bg-slate-900 rounded-lg px-3 py-2">
                <div className="text-white text-sm">{donor.first_name} {donor.last_name}</div>
                <div className="flex items-center gap-3">
                  <span className="text-red-400 text-lg">↓</span>
                  <span className="text-white text-sm">${health.totalGiven.toFixed(0)} LTV</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
