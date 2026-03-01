'use client'

import { useState } from 'react'
import AddDonationModal from './AddDonationModal'

interface Donation {
  id: string; amount: number; date: string; campaign?: string | null; method: string; recurring: boolean; donor_id: string
}
interface Donor { id: string; first_name: string; last_name: string; donations: Donation[] }

interface Props {
  orgId: string
  donations: Donation[]
  donors: Donor[]
  campaigns: Array<{ id: string; name: string }>
  onRefresh: () => void
}

export default function DonationList({ orgId, donations, donors, campaigns, onRefresh }: Props) {
  const [showAdd, setShowAdd] = useState(false)
  const [filterCampaign, setFilterCampaign] = useState('')
  const [filterMethod, setFilterMethod] = useState('')
  const [filterDateFrom, setFilterDateFrom] = useState('')
  const [filterDateTo, setFilterDateTo] = useState('')

  const donorMap = Object.fromEntries(donors.map(d => [d.id, d]))

  const filtered = donations.filter(d => {
    if (filterCampaign && d.campaign !== filterCampaign) return false
    if (filterMethod && d.method !== filterMethod) return false
    if (filterDateFrom && d.date < filterDateFrom) return false
    if (filterDateTo && d.date > filterDateTo) return false
    return true
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const totalFiltered = filtered.reduce((s, d) => s + Number(d.amount), 0)

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <select value={filterCampaign} onChange={e => setFilterCampaign(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500">
          <option value="">All Campaigns</option>
          {campaigns.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
        </select>
        <select value={filterMethod} onChange={e => setFilterMethod(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500">
          <option value="">All Methods</option>
          {['online','card','check','cash','recurring'].map(m => <option key={m} value={m} className="capitalize">{m}</option>)}
        </select>
        <input type="date" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500" />
        <input type="date" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500" />
        <div className="flex-1" />
        <button onClick={() => setShowAdd(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2 rounded-lg transition-colors text-sm whitespace-nowrap">
          + Record Donation
        </button>
      </div>

      {filtered.length > 0 && (
        <div className="text-sm text-slate-400">
          {filtered.length} donation{filtered.length !== 1 ? 's' : ''} · 
          <span className="text-emerald-400 font-semibold ml-1">${totalFiltered.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span> total
        </div>
      )}

      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left text-xs text-slate-400 uppercase tracking-wide px-4 py-3">Date</th>
                <th className="text-left text-xs text-slate-400 uppercase tracking-wide px-4 py-3">Donor</th>
                <th className="text-left text-xs text-slate-400 uppercase tracking-wide px-4 py-3">Amount</th>
                <th className="text-left text-xs text-slate-400 uppercase tracking-wide px-4 py-3 hidden md:table-cell">Campaign</th>
                <th className="text-left text-xs text-slate-400 uppercase tracking-wide px-4 py-3 hidden md:table-cell">Method</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {filtered.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  {donations.length === 0 ? 'No donations recorded yet.' : 'No donations match your filters.'}
                </td></tr>
              ) : filtered.map(d => {
                const donor = donorMap[d.donor_id]
                return (
                  <tr key={d.id} className="hover:bg-slate-700/50 transition-colors">
                    <td className="px-4 py-3 text-slate-300 text-sm">{new Date(d.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-white text-sm">
                      {donor ? `${donor.first_name} ${donor.last_name}` : 'Unknown'}
                    </td>
                    <td className="px-4 py-3 text-emerald-400 font-semibold">${Number(d.amount).toFixed(2)}</td>
                    <td className="px-4 py-3 text-slate-400 text-sm hidden md:table-cell">{d.campaign || '—'}</td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full capitalize">{d.method}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <AddDonationModal
          orgId={orgId}
          donors={donors}
          campaigns={campaigns}
          onClose={() => setShowAdd(false)}
          onAdded={() => { onRefresh(); setShowAdd(false) }}
        />
      )}
    </div>
  )
}
