'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface Donor { id: string; first_name: string; last_name: string }

interface Props {
  orgId: string
  donors: Donor[]
  campaigns: Array<{ id: string; name: string }>
  onClose: () => void
  onAdded: () => void
  preselectedDonorId?: string
}

export default function AddDonationModal({ orgId, donors, campaigns, onClose, onAdded, preselectedDonorId }: Props) {
  const [form, setForm] = useState({
    donor_id: preselectedDonorId || '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    campaign: '',
    method: 'online',
    recurring: false,
    notes: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const set = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    const { error: err } = await supabase.from('donations').insert({
      org_id: orgId,
      donor_id: form.donor_id,
      amount: parseFloat(form.amount),
      date: form.date,
      campaign: form.campaign || null,
      method: form.method,
      recurring: form.recurring,
      notes: form.notes || null
    })
    setSubmitting(false)
    if (err) { setError(err.message); return }
    onAdded()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
      <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-slate-700 shadow-2xl">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-lg font-bold text-white">Record Donation</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-xl">×</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Donor *</label>
            <select required value={form.donor_id} onChange={e => set('donor_id', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500">
              <option value="">Select a donor...</option>
              {donors.map(d => (
                <option key={d.id} value={d.id}>{d.first_name} {d.last_name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Amount ($) *</label>
              <input required type="number" min="0.01" step="0.01" value={form.amount} onChange={e => set('amount', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                placeholder="100.00" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Date *</label>
              <input required type="date" value={form.date} onChange={e => set('date', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Method</label>
              <select value={form.method} onChange={e => set('method', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500">
                <option value="online">Online</option>
                <option value="card">Card</option>
                <option value="check">Check</option>
                <option value="cash">Cash</option>
                <option value="recurring">Recurring</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Campaign</label>
              <select value={form.campaign} onChange={e => set('campaign', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500">
                <option value="">None</option>
                {campaigns.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="recurring" checked={form.recurring}
              onChange={e => set('recurring', e.target.checked)}
              className="rounded border-slate-600 bg-slate-900" />
            <label htmlFor="recurring" className="text-sm text-slate-400">Recurring donation</label>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Notes</label>
            <textarea value={form.notes} onChange={e => set('notes', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
              rows={2} placeholder="Optional notes..." />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-medium py-2.5 rounded-lg transition-colors text-sm">
              Cancel
            </button>
            <button type="submit" disabled={submitting}
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-lg transition-colors text-sm disabled:opacity-50">
              {submitting ? 'Recording...' : 'Record Donation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
