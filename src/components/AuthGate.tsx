'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

interface AuthGateProps {
  children: (user: User, orgId: string) => React.ReactNode
}

export default function AuthGate({ children }: AuthGateProps) {
  const [user, setUser] = useState<User | null>(null)
  const [orgId, setOrgId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [orgName, setOrgName] = useState('')
  const [orgType, setOrgType] = useState('nonprofit')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setUser(data.session.user)
        ensureOrg(data.session.user.id)
      } else {
        setLoading(false)
      }
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user)
        ensureOrg(session.user.id)
      } else {
        setUser(null)
        setOrgId(null)
        setLoading(false)
      }
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function ensureOrg(userId: string) {
    const { data: orgs } = await supabase
      .from('organizations')
      .select('id')
      .eq('user_id', userId)
      .limit(1)
    if (orgs && orgs.length > 0) {
      setOrgId(orgs[0].id)
      setLoading(false)
    } else {
      setLoading(false)
    }
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      if (mode === 'signup') {
        const { data, error: authError } = await supabase.auth.signUp({ email, password })
        if (authError) throw authError
        if (data.user) {
          const { data: org, error: orgError } = await supabase
            .from('organizations')
            .insert({ user_id: data.user.id, name: orgName || 'My Organization', type: orgType })
            .select('id')
            .single()
          if (orgError) throw orgError
          setOrgId(org.id)
          setUser(data.user)
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
        if (authError) throw authError
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-indigo-400 animate-pulse text-lg">Loading DonorPulse...</div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="text-3xl font-bold text-indigo-400 mb-2">💗 DonorPulse</div>
            <p className="text-slate-400">Donor retention intelligence for nonprofits</p>
          </div>
          <div className="bg-slate-800 rounded-2xl p-8 shadow-xl border border-slate-700">
            <div className="flex mb-6 bg-slate-900 rounded-lg p-1">
              <button
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${mode === 'login' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                onClick={() => setMode('login')}
              >Sign In</button>
              <button
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${mode === 'signup' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                onClick={() => setMode('signup')}
              >Create Account</button>
            </div>
            <form onSubmit={handleAuth} className="space-y-4">
              {mode === 'signup' && (
                <>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Organization Name</label>
                    <input
                      type="text"
                      value={orgName}
                      onChange={e => setOrgName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                      placeholder="Hope Community Church"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-400 mb-1">Organization Type</label>
                    <select
                      value={orgType}
                      onChange={e => setOrgType(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="nonprofit">Nonprofit</option>
                      <option value="church">Church</option>
                      <option value="community">Community Org</option>
                    </select>
                  </div>
                </>
              )}
              <div>
                <label className="block text-sm text-slate-400 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  placeholder="••••••••"
                />
              </div>
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50"
              >
                {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  if (!orgId) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-slate-800 rounded-2xl p-8 shadow-xl border border-slate-700">
            <h2 className="text-xl font-bold text-white mb-4">Set Up Your Organization</h2>
            <form onSubmit={async (e) => {
              e.preventDefault()
              setSubmitting(true)
              const { data: org, error: orgError } = await supabase
                .from('organizations')
                .insert({ user_id: user.id, name: orgName || 'My Organization', type: orgType })
                .select('id')
                .single()
              if (!orgError && org) setOrgId(org.id)
              setSubmitting(false)
            }} className="space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">Organization Name</label>
                <input
                  type="text"
                  value={orgName}
                  onChange={e => setOrgName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                  placeholder="Hope Community Church"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">Organization Type</label>
                <select
                  value={orgType}
                  onChange={e => setOrgType(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="nonprofit">Nonprofit</option>
                  <option value="church">Church</option>
                  <option value="community">Community Org</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50"
              >
                {submitting ? 'Creating...' : 'Get Started'}
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  return <>{children(user, orgId)}</>
}
