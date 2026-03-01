'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface Campaign {
  id: string; org_id: string; name: string; goal_amount: number | null; start_date: string | null; end_date: string | null; created_at: string
}
interface Donation {
  id: string; amount: number; date: string; campaign?: string | null; method: string; recurring: boolean; donor_id: string
}
interface Donor { id: string; first_name: string; last_name: string; first_gift_date: string | null }

interface Props {
  orgId: string
  campaigns: Campaign[]
  donations: Donation[]
  donors: Donor[]
  onRefresh: () => void
}

export default function CampaignList({ orgId, campaigns, donations, donors, onRefresh }: Props) {
  const [showAdd, setShowAdd] = useState(false)
  const [selected, setSelected] = useState<Campaign | null>(null)
  const [form, setForm] = useState({ name: '', goal_amount: '', start_date: '', end_date: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    const { error: err } = await supabase.from('campaigns').insert({
      org_id: orgId,
      name: form.name,
      goal_amount: form.goal_amount ? parseFloat(form.goal_amount) : null,
      start_date: form.start_date || null,
      end_date: form.end_date || null
    })
    setSubmitting(false)
    if (err) { setError(err.message); return }
    setShowAdd(false)
    setForm({ name: '', goal_amount: '', start_date: '', end_date: '' })
    onRefresh()
  }

  if (selected) {
    const campDonations = donations.filter(d => d.campaign === selected.name)
    const totalRaised = campDonations.reduce((s, d) => s + Number(d.amount), 0)
    const avgGift = campDonations.length > 0 ? totalRaised / campDonations.length : 0
    const donorIds = new Set(campDonations.map(d => d.donor_id))
    const campDonors = donors.filter(d => donorIds.has(d.id))
    const newDonors = campDonors.filter(d => {
      if (!d.first_gift_date) return false
      const firstYear = new Date(d.first_gift_date).getFullYear()
      const campYear = selected.start_date ? new Date(selected.start_date).getFullYear() : new Date().getFullYear()
      return firstYear >= campYear
    })

    return (
      <div className="space-y-5">
        <button onClick={() => setSelected(null)} className="text-indigo-400 hover:text-indigo-300 text-sm">← Back to campaigns</button>
        <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
          <h2 className="text-xl font-bold text-white mb-1">{selected.name}</h2>
          {selected.start_date && <p className="text-slate-400 text-sm">
            {new Date(selected.start_date).toLocaleDateString()} — {selected.end_date ? new Date(selected.end_date).toLocaleDateString() : 'Ongoing'}
          </p>}
          {selected.goal_amount && (
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">Progress</span>
                <span className="text-white font-semibold">${totalRaised.toFixed(0)} / ${selected.goal_amount.toLocaleString()}</span>
              </div>
              <div className="bg-slate-700 rounded-full h-3 overflow-hidden">
                <div className="bg-indigo-500 h-3 rounded-full transition-all"
                  style={{ width: `${Math.min(100, (totalRaised / selected.goal_amount) * 100)}%` }} />
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {Math.round((totalRaised / selected.goal_amount) * 100)}% of goal
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5">
            {[
              { label: 'Total Raised', value: `$${totalRaised.toFixed(0)}` },
              { label: 'Donors', value: donorIds.size.toString() },
              { label: 'Avg Gift', value: `$${avgGift.toFixed(0)}` },
              { label: 'New Donors', value: newDonors.length.toString() },
            ].map(m => (
              <div key={m.label} className="bg-slate-900 rounded-lg p-3 text-center">
                <div className="text-lg font-bold text-white">{m.value}</div>
                <div className="text-xs text-slate-400">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShowAdd(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-4 py-2 rounded-lg transition-colors text-sm">
          + New Campaign
        </button>
      </div>

      {campaigns.length === 0 ? (
        <div className="bg-slate-800 rounded-xl p-8 text-center border border-slate-700">
          <div className="text-4xl mb-3">🎯</div>
          <div className="text-white font-semibold mb-1">No campaigns yet</div>
          <div className="text-slate-400 text-sm">Create a campaign to track fundraising goals</div>
        </div>
      ) : (
        <div className="space-y-3">
          {campaigns.map(c => {
            const campDonations = donations.filter(d => d.campaign === c.name)
            const raised = campDonations.reduce((s, d) => s + Number(d.amount), 0)
            const pct = c.goal_amount ? Math.min(100, Math.round((raised / c.goal_amount) * 100)) : null
            return (
              <div key={c.id} onClick={() => setSelected(c)}
                className="bg-slate-800 rounded-xl p-4 border border-slate-700 cursor-pointer hover:border-indigo-500 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <div className="text-white font-semibold">{c.name}</div>
                    {c.start_date && <div className="text-xs text-slate-500">
                      {new Date(c.start_date).toLocaleDateString()} {c.end_date ? `→ ${new Date(c.end_date).toLocaleDateString()}` : ''}
                    </div>}
                  </div>
                  <div className="text-right">
                    <div className="text-emerald-400 font-bold">${raised.toFixed(0)}</div>
                    {c.goal_amount && <div className="text-xs text-slate-500">of ${c.goal_amount.toLocaleString()}</div>}
                  </div>
                </div>
                {pct !== null && (
                  <div className="bg-slate-700 rounded-full h-2 overflow-hidden">
                    <div className={`h-2 rounded-full ${pct >= 100 ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                      style={{ width: `${pct}%` }} />
                  </div>
                )}
                <div className="text-xs text-slate-500 mt-1">{campDonations.length} gift{campDonations.length !== 1 ? 's' : ''} recorded</div>
              </div>
            )
          })}
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-slate-700 shadow-2xl">
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-lg font-bold text-white">New Campaign</h3>
              <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-white text-xl">×</button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Campaign Name *</label>
                <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="Year-End Appeal 2026" />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Goal Amount ($)</label>
                <input type="number" min="0" step="0.01" value={form.goal_amount} onChange={e => setForm(f => ({ ...f, goal_amount: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  placeholder="10000" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Start Date</label>
                  <input type="date" value={form.start_date} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">End Date</label>
                  <input type="date" value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500" />
                </div>
              </div>
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowAdd(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-medium py-2.5 rounded-lg transition-colors text-sm">Cancel</button>
                <button type="submit" disabled={submitting}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-lg transition-colors text-sm disabled:opacity-50">
                  {submitting ? 'Creating...' : 'Create Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
