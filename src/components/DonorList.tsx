'use client'

import { useState } from 'react'
import { calculateDonorHealth, getGradeColor, getRiskColor } from '@/lib/intelligence'
import AddDonorModal from './AddDonorModal'
import AddDonationModal from './AddDonationModal'

interface Donation {
  id: string; amount: number; date: string; campaign?: string | null; method: string; recurring: boolean; donor_id: string
}
interface Donor {
  id: string; first_name: string; last_name: string; email: string | null; phone: string | null
  source: string; first_gift_date: string | null; notes: string | null; created_at: string
  donations: Donation[]
}

interface Props {
  orgId: string
  donors: Donor[]
  campaigns: Array<{ id: string; name: string }>
  onRefresh: () => void
}

export default function DonorList({ orgId, donors, campaigns, onRefresh }: Props) {
  const [showAddDonor, setShowAddDonor] = useState(false)
  const [showAddDonation, setShowAddDonation] = useState(false)
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null)
  const [search, setSearch] = useState('')

  const filtered = donors.filter(d =>
    `${d.first_name} ${d.last_name} ${d.email || ''}`.toLowerCase().includes(search.toLowerCase())
  )

  if (selectedDonor) {
    const health = calculateDonorHealth(selectedDonor.donations)
    const sortedDonations = [...selectedDonor.donations].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => setSelectedDonor(null)}
            className="text-indigo-400 hover:text-indigo-300 text-sm flex items-center gap-1">
            ← Back to donors
          </button>
        </div>
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">{selectedDonor.first_name} {selectedDonor.last_name}</h2>
              {selectedDonor.email && <p className="text-slate-400 mt-1">{selectedDonor.email}</p>}
              {selectedDonor.phone && <p className="text-slate-400">{selectedDonor.phone}</p>}
            </div>
            <div className="text-center">
              <div className={`text-3xl font-bold rounded-xl px-4 py-2 ${getGradeColor(health.grade)}`}>{health.grade}</div>
              <div className="text-xs text-slate-400 mt-1">Health Grade</div>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-slate-900 rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-white">${health.totalGiven.toFixed(2)}</div>
              <div className="text-xs text-slate-400">Lifetime Given</div>
            </div>
            <div className="bg-slate-900 rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-white">{health.giftCount}</div>
              <div className="text-xs text-slate-400">Total Gifts</div>
            </div>
            <div className="bg-slate-900 rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-white">{health.daysSinceLastGift === 9999 ? 'N/A' : `${health.daysSinceLastGift}d`}</div>
              <div className="text-xs text-slate-400">Since Last Gift</div>
            </div>
            <div className="bg-slate-900 rounded-lg p-3 text-center">
              <div className={`text-lg font-bold ${getRiskColor(health.churnRisk)}`}>{health.churnRisk}</div>
              <div className="text-xs text-slate-400">Churn Risk</div>
            </div>
          </div>
          {/* Health breakdown */}
          <div className="mt-5">
            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">Health Score Breakdown</h4>
            <div className="space-y-2">
              {[
                { label: 'Recency (40%)', score: health.recencyScore },
                { label: 'Frequency (25%)', score: health.frequencyScore },
                { label: 'Monetary Trend (20%)', score: health.monetaryScore },
                { label: 'Consistency (15%)', score: health.consistencyScore },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-3">
                  <div className="text-sm text-slate-400 w-44">{item.label}</div>
                  <div className="flex-1 bg-slate-900 rounded-full h-2">
                    <div className="bg-indigo-500 h-2 rounded-full" style={{ width: `${item.score}%` }} />
                  </div>
                  <div className="text-sm text-white w-8 text-right">{item.score}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-slate-700">
            <h3 className="text-white font-semibold">Donation History</h3>
            <button
              onClick={() => setShowAddDonation(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-3 py-1.5 rounded-lg transition-colors"
            >+ Add Donation</button>
          </div>
          {sortedDonations.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No donations recorded yet</div>
          ) : (
            <div className="divide-y divide-slate-700">
              {sortedDonations.map(d => (
                <div key={d.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <div className="text-white text-sm">{new Date(d.date).toLocaleDateString()}</div>
                    <div className="text-slate-400 text-xs capitalize">{d.method}{d.campaign ? ` · ${d.campaign}` : ''}</div>
                  </div>
                  <div className="text-emerald-400 font-semibold">${Number(d.amount).toFixed(2)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        {showAddDonation && (
          <AddDonationModal
            orgId={orgId}
            donors={donors}
            campaigns={campaigns}
            preselectedDonorId={selectedDonor.id}
            onClose={() => setShowAddDonation(false)}
            onAdded={() => { onRefresh(); setShowAddDonation(false) }}
          />
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search donors..."
          className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 flex-1 min-w-48"
        />
        <button onClick={() => setShowAddDonor(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2 rounded-lg transition-colors text-sm whitespace-nowrap">
          + Add Donor
        </button>
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left text-xs text-slate-400 uppercase tracking-wide px-4 py-3">Donor</th>
                <th className="text-left text-xs text-slate-400 uppercase tracking-wide px-4 py-3">Health</th>
                <th className="text-left text-xs text-slate-400 uppercase tracking-wide px-4 py-3 hidden md:table-cell">Total Given</th>
                <th className="text-left text-xs text-slate-400 uppercase tracking-wide px-4 py-3 hidden md:table-cell">Last Gift</th>
                <th className="text-left text-xs text-slate-400 uppercase tracking-wide px-4 py-3 hidden lg:table-cell">Gifts</th>
                <th className="text-left text-xs text-slate-400 uppercase tracking-wide px-4 py-3">Trend</th>
                <th className="text-left text-xs text-slate-400 uppercase tracking-wide px-4 py-3 hidden md:table-cell">Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  {donors.length === 0 ? 'No donors yet. Add your first donor!' : 'No donors match your search.'}
                </td></tr>
              ) : filtered.map(donor => {
                const health = calculateDonorHealth(donor.donations)
                const sortedDons = [...donor.donations].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                const lastGiftDate = sortedDons[0]?.date
                return (
                  <tr key={donor.id} onClick={() => setSelectedDonor(donor)}
                    className="hover:bg-slate-700/50 cursor-pointer transition-colors">
                    <td className="px-4 py-3">
                      <div className="text-white text-sm font-medium">{donor.first_name} {donor.last_name}</div>
                      {donor.email && <div className="text-slate-400 text-xs">{donor.email}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${getGradeColor(health.grade)}`}>
                        {health.grade} ({health.score})
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-white text-sm">${health.totalGiven.toFixed(0)}</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-slate-400 text-sm">
                        {lastGiftDate ? new Date(lastGiftDate).toLocaleDateString() : '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="text-slate-400 text-sm">{health.giftCount}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-lg ${health.trend === '↑' ? 'text-emerald-400' : health.trend === '↓' ? 'text-red-400' : 'text-slate-400'}`}>
                        {health.trend}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={`text-xs font-medium ${getRiskColor(health.churnRisk)}`}>{health.churnRisk}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showAddDonor && (
        <AddDonorModal orgId={orgId} onClose={() => setShowAddDonor(false)} onAdded={onRefresh} />
      )}
    </div>
  )
}
