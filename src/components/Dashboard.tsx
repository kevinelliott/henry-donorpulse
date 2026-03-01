'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'
import Overview from './Overview'
import DonorList from './DonorList'
import DonationList from './DonationList'
import IntelligencePanel from './IntelligencePanel'
import CampaignList from './CampaignList'
import ReportGenerator from './ReportGenerator'

interface Props {
  user: User
  orgId: string
}

type Tab = 'overview' | 'donors' | 'donations' | 'intelligence' | 'campaigns'

interface Donation {
  id: string; amount: number; date: string; campaign?: string | null; method: string; recurring: boolean; donor_id: string
}
interface Donor {
  id: string; first_name: string; last_name: string; email: string | null; phone: string | null
  source: string; first_gift_date: string | null; notes: string | null; created_at: string
  donations: Donation[]
}
interface Campaign {
  id: string; org_id: string; name: string; goal_amount: number | null; start_date: string | null; end_date: string | null; created_at: string
}

export default function Dashboard({ user, orgId }: Props) {
  const [tab, setTab] = useState<Tab>('overview')
  const [donors, setDonors] = useState<Donor[]>([])
  const [donations, setDonations] = useState<Donation[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [orgName, setOrgName] = useState('My Organization')
  const [loading, setLoading] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    const [orgRes, donorsRes, donationsRes, campaignsRes] = await Promise.all([
      supabase.from('organizations').select('name').eq('id', orgId).single(),
      supabase.from('donors').select('*').eq('org_id', orgId).order('created_at', { ascending: false }),
      supabase.from('donations').select('*').eq('org_id', orgId).order('date', { ascending: false }),
      supabase.from('campaigns').select('*').eq('org_id', orgId).order('created_at', { ascending: false }),
    ])
    if (orgRes.data) setOrgName(orgRes.data.name)
    
    const dons = (donationsRes.data || []) as Donation[]
    const donorData = (donorsRes.data || []) as Omit<Donor, 'donations'>[]
    
    // Attach donations to donors
    const donorsWithDonations: Donor[] = donorData.map(d => ({
      ...d,
      donations: dons.filter(don => don.donor_id === d.id)
    }))
    
    setDonors(donorsWithDonations)
    setDonations(dons)
    setCampaigns((campaignsRes.data || []) as Campaign[])
    setLoading(false)
  }, [orgId])

  useEffect(() => { fetchData() }, [fetchData])

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'donors', label: 'Donors', icon: '👥' },
    { id: 'donations', label: 'Donations', icon: '💰' },
    { id: 'intelligence', label: 'Intelligence', icon: '🧠' },
    { id: 'campaigns', label: 'Campaigns', icon: '🎯' },
  ]

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-xl font-bold text-indigo-400">💗 DonorPulse</div>
            <div className="hidden sm:block text-slate-500 text-sm">|</div>
            <div className="hidden sm:block text-slate-400 text-sm truncate max-w-48">{orgName}</div>
          </div>
          <div className="flex items-center gap-3">
            <ReportGenerator donors={donors} donations={donations} campaigns={campaigns} orgName={orgName} />
            <button
              onClick={async () => { await supabase.auth.signOut() }}
              className="text-slate-400 hover:text-white text-sm transition-colors"
            >Sign out</button>
          </div>
        </div>
      </header>

      {/* Tab Nav */}
      <div className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  tab === t.id
                    ? 'border-indigo-500 text-indigo-400'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                <span>{t.icon}</span>
                <span>{t.label}</span>
                {t.id === 'intelligence' && (
                  <span className="bg-indigo-600 text-white text-xs px-1.5 rounded-full ml-0.5">AI</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-indigo-400 animate-pulse">Loading your data...</div>
          </div>
        ) : (
          <>
            {tab === 'overview' && <Overview donors={donors} donations={donations} />}
            {tab === 'donors' && (
              <DonorList orgId={orgId} donors={donors} campaigns={campaigns} onRefresh={fetchData} />
            )}
            {tab === 'donations' && (
              <DonationList orgId={orgId} donations={donations} donors={donors} campaigns={campaigns} onRefresh={fetchData} />
            )}
            {tab === 'intelligence' && <IntelligencePanel donors={donors} />}
            {tab === 'campaigns' && (
              <CampaignList orgId={orgId} campaigns={campaigns} donations={donations} donors={donors} onRefresh={fetchData} />
            )}
          </>
        )}
      </main>
    </div>
  )
}
