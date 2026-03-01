'use client'

import { calculateDonorHealth, calculateRetentionRates, getRiskColor } from '@/lib/intelligence'

interface Donation {
  id: string; amount: number; date: string; campaign?: string | null; method: string; recurring: boolean; donor_id: string
}
interface Donor {
  id: string; first_name: string; last_name: string; email: string | null
  first_gift_date: string | null; donations: Donation[]
}
interface Campaign {
  id: string; name: string; goal_amount: number | null; start_date: string | null; end_date: string | null
}

interface Props {
  donors: Donor[]
  donations: Donation[]
  campaigns: Campaign[]
  orgName: string
}

export default function ReportGenerator({ donors, donations, campaigns, orgName }: Props) {
  function generateReport() {
    const now = new Date()
    const currentYear = now.getFullYear()

    const donorHealth = donors.map(d => ({ donor: d, health: calculateDonorHealth(d.donations) }))
    const retention = calculateRetentionRates(
      donors.map(d => ({ id: d.id, first_gift_date: d.first_gift_date, donations: d.donations }))
    )

    const totalRaised = donations.reduce((s, d) => s + Number(d.amount), 0)
    const atRisk = donorHealth.filter(({ health }) => health.churnRisk === 'High' || health.churnRisk === 'Critical')
    const lybunt = donors.filter(d => {
      const gaveLastYear = d.donations.some(don => new Date(don.date).getFullYear() === currentYear - 1)
      const gaveThisYear = d.donations.some(don => new Date(don.date).getFullYear() === currentYear)
      return gaveLastYear && !gaveThisYear
    })

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>DonorPulse Report - ${orgName}</title>
  <style>
    body { font-family: Georgia, serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #1e293b; }
    h1 { color: #4f46e5; border-bottom: 2px solid #4f46e5; padding-bottom: 10px; }
    h2 { color: #1e293b; margin-top: 30px; border-left: 4px solid #4f46e5; padding-left: 12px; }
    .metric { display: inline-block; background: #f1f5f9; border-radius: 8px; padding: 12px 20px; margin: 5px; text-align: center; min-width: 120px; }
    .metric .value { font-size: 24px; font-weight: bold; color: #4f46e5; }
    .metric .label { font-size: 12px; color: #64748b; margin-top: 3px; }
    .risk-high { color: #ef4444; font-weight: bold; }
    .risk-critical { color: #dc2626; font-weight: bold; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th { background: #f1f5f9; text-align: left; padding: 8px 12px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; }
    td { padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; color: #94a3b8; font-size: 12px; }
    .benchmark { background: #fef3c7; border: 1px solid #fbbf24; border-radius: 6px; padding: 10px; margin: 10px 0; font-size: 13px; }
    .action { background: #ede9fe; border-radius: 6px; padding: 10px; margin: 6px 0; font-size: 13px; }
  </style>
</head>
<body>
  <h1>💗 DonorPulse Retention Report</h1>
  <p><strong>Organization:</strong> ${orgName}</p>
  <p><strong>Generated:</strong> ${now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>

  <h2>Key Metrics</h2>
  <div>
    <div class="metric"><div class="value">${donors.length}</div><div class="label">Total Donors</div></div>
    <div class="metric"><div class="value">$${totalRaised.toLocaleString('en-US', { maximumFractionDigits: 0 })}</div><div class="label">Total Raised</div></div>
    <div class="metric"><div class="value">${donations.length > 0 ? '$' + (totalRaised / donations.length).toFixed(0) : '$0'}</div><div class="label">Avg Gift</div></div>
    <div class="metric"><div class="value">${atRisk.length}</div><div class="label">At-Risk Donors</div></div>
  </div>

  <h2>Retention Rates</h2>
  <div class="benchmark">🏛️ National nonprofit average: 45% retention rate</div>
  <table>
    <thead><tr><th>Metric</th><th>Your Rate</th><th>Benchmark</th><th>Status</th></tr></thead>
    <tbody>
      <tr><td>First-Time Donor Retention</td><td>${retention.firstTimeRetentionRate}%</td><td>45%</td>
        <td>${retention.firstTimeRetentionRate >= 45 ? '✅ Above average' : '⚠️ Below average'}</td></tr>
      <tr><td>Repeat Donor Retention</td><td>${retention.repeatRetentionRate}%</td><td>65%</td>
        <td>${retention.repeatRetentionRate >= 65 ? '✅ Above average' : '⚠️ Below average'}</td></tr>
      <tr><td>Overall Retention (YoY)</td><td>${retention.overallRetentionRate}%</td><td>45%</td>
        <td>${retention.overallRetentionRate >= 45 ? '✅ Above average' : '⚠️ Below average'}</td></tr>
    </tbody>
  </table>

  <h2>At-Risk Donors (${atRisk.length})</h2>
  ${atRisk.length === 0 ? '<p>✅ No high-risk donors at this time. Excellent!</p>' : `
  <table>
    <thead><tr><th>Donor</th><th>Risk Level</th><th>Days Since Gift</th><th>Lifetime Value</th><th>Action</th></tr></thead>
    <tbody>
      ${atRisk.slice(0, 15).map(({ donor, health }) => `
      <tr>
        <td>${donor.first_name} ${donor.last_name}</td>
        <td class="risk-${health.churnRisk.toLowerCase()}">${health.churnRisk}</td>
        <td>${health.daysSinceLastGift === 9999 ? 'Never' : health.daysSinceLastGift + ' days'}</td>
        <td>$${health.totalGiven.toFixed(0)}</td>
        <td>${health.totalGiven > 1000 ? 'Personal call' : health.totalGiven > 200 ? 'Personalized email' : 'Email sequence'}</td>
      </tr>`).join('')}
    </tbody>
  </table>`}

  <h2>LYBUNT List — Last Year But Not This Year (${lybunt.length})</h2>
  ${lybunt.length === 0 ? '<p>✅ All prior-year donors have given again this year.</p>' : `
  <table>
    <thead><tr><th>Donor</th><th>Email</th><th>Lifetime Value</th><th>Suggested Outreach</th></tr></thead>
    <tbody>
      ${lybunt.slice(0, 15).map((d, i) => {
        const h = calculateDonorHealth(d.donations)
        return `<tr>
          <td>${d.first_name} ${d.last_name}</td>
          <td>${d.email || '—'}</td>
          <td>$${h.totalGiven.toFixed(0)}</td>
          <td>${i < 3 ? 'Personal phone call' : h.totalGiven > 500 ? 'Handwritten note' : 'Email reactivation'}</td>
        </tr>`
      }).join('')}
    </tbody>
  </table>`}

  <h2>Recommended Actions</h2>
  ${atRisk.slice(0, 3).map(({ donor }) => `
  <div class="action">📞 Call ${donor.first_name} ${donor.last_name} — at risk of lapsing. A personal touch goes a long way.</div>
  `).join('')}
  ${lybunt.slice(0, 3).map(d => `
  <div class="action">✉️ Send personalized outreach to ${d.first_name} ${d.last_name} — gave last year, hasn't given yet this year.</div>
  `).join('')}
  ${atRisk.length === 0 && lybunt.length === 0 ? '<div class="action">✅ Your donor retention looks healthy. Focus on acquiring new donors and stewarding your current ones.</div>' : ''}

  <h2>Campaign Performance</h2>
  ${campaigns.length === 0 ? '<p>No campaigns created yet.</p>' : `
  <table>
    <thead><tr><th>Campaign</th><th>Raised</th><th>Goal</th><th>Progress</th><th>Donors</th></tr></thead>
    <tbody>
      ${campaigns.map(c => {
        const campDons = donations.filter(d => d.campaign === c.name)
        const raised = campDons.reduce((s, d) => s + Number(d.amount), 0)
        const pct = c.goal_amount ? Math.round((raised / c.goal_amount) * 100) : null
        return `<tr>
          <td>${c.name}</td>
          <td>$${raised.toFixed(0)}</td>
          <td>${c.goal_amount ? '$' + c.goal_amount.toLocaleString() : 'No goal'}</td>
          <td>${pct !== null ? pct + '%' : '—'}</td>
          <td>${new Set(campDons.map(d => d.donor_id)).size}</td>
        </tr>`
      }).join('')}
    </tbody>
  </table>`}

  <div class="footer">
    <p>Generated by DonorPulse — Donor retention intelligence for nonprofits | donorpulse.app</p>
    <p>This report contains confidential donor information. Handle with care.</p>
  </div>
</body>
</html>`

    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `DonorPulse-Report-${now.toISOString().split('T')[0]}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-white font-semibold">Download Retention Report</h3>
          <p className="text-slate-400 text-sm mt-0.5">
            Full HTML report: retention rates, at-risk donors, LYBUNT list, recommended actions, campaign performance
          </p>
        </div>
        <button
          onClick={generateReport}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2.5 rounded-lg transition-colors text-sm whitespace-nowrap ml-4"
        >
          📄 Download Report
        </button>
      </div>
    </div>
  )
}
