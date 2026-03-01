import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-900 text-white">
      {/* Nav */}
      <nav className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="text-xl font-bold text-indigo-400">💗 DonorPulse</div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-slate-400 hover:text-white text-sm transition-colors">Sign In</Link>
            <Link href="/dashboard"
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <div className="inline-block bg-indigo-900/50 text-indigo-300 text-sm font-medium px-4 py-1.5 rounded-full mb-6 border border-indigo-700">
          Bloomerang charges $99/mo. We charge $19/mo. 🎯
        </div>
        <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
          Stop losing donors<br />
          <span className="text-indigo-400">you don&apos;t know are leaving.</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10">
          Retention intelligence for nonprofits. Know which donors are about to lapse.
          See health scores, churn risk, and revenue at stake — before it&apos;s too late.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/dashboard"
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-4 rounded-xl text-lg transition-colors">
            Start Free — No credit card needed
          </Link>
          <Link href="#pricing"
            className="bg-slate-800 hover:bg-slate-700 text-white font-semibold px-8 py-4 rounded-xl text-lg transition-colors border border-slate-700">
            See Pricing
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-slate-800/50 border-y border-slate-800 py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { stat: '57%', label: 'of first-time donors never give again', sub: 'Without retention intelligence, you never see it coming' },
              { stat: '45%', label: 'average nonprofit retention rate', sub: 'The national benchmark most nonprofits never measure against' },
              { stat: '5×', label: 'cheaper to retain than acquire', sub: 'Recovering a lapsed donor costs 5x less than finding a new one' },
            ].map(s => (
              <div key={s.stat} className="p-6">
                <div className="text-5xl font-bold text-indigo-400 mb-2">{s.stat}</div>
                <div className="text-white font-semibold mb-1">{s.label}</div>
                <div className="text-slate-400 text-sm">{s.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-4">From data to action in minutes</h2>
        <p className="text-slate-400 text-center mb-12">No complex setup. No training required. Just clarity.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { step: '1', icon: '📥', title: 'Add your donors & gifts', desc: 'Import your existing donor list or enter donations manually. Track giving history, campaigns, and donor info.' },
            { step: '2', icon: '🧠', title: 'See health scores & churn risk', desc: 'Every donor gets an A–F health score based on recency, frequency, giving trend, and consistency. Churn risk updates in real-time.' },
            { step: '3', icon: '🎯', title: 'Take action before they lapse', desc: 'LYBUNT lists, revenue-at-risk calculator, and suggested outreach actions — so you know exactly who to call and when.' },
          ].map(s => (
            <div key={s.step} className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center text-sm font-bold">{s.step}</div>
                <div className="text-2xl">{s.icon}</div>
              </div>
              <h3 className="text-white font-semibold text-lg mb-2">{s.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-slate-800/30 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-4">Intelligence that actually moves the needle</h2>
          <p className="text-slate-400 text-center mb-12">Not just a CRM. Retention intelligence built for nonprofits.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: '🏥', title: 'Donor Health Score (A–F)', desc: 'Weighted algorithm: recency (40%), frequency (25%), monetary trend (20%), consistency (15%). Updated automatically.' },
              { icon: '🚨', title: 'Churn Risk Classification', desc: 'Low / Medium / High / Critical risk based on health score and days since last gift. See the danger before it arrives.' },
              { icon: '📊', title: 'Retention Rate Dashboard', desc: 'First-time vs repeat donor retention. Compare against the national 45% benchmark. Know if you\'re above or below.' },
              { icon: '💸', title: 'Revenue at Risk Calculator', desc: '"You could lose $X if these donors lapse." See exactly which dollars are in danger and who you need to call.' },
              { icon: '📋', title: 'LYBUNT List', desc: 'Last Year But Unfortunately Not This Year. Every donor who gave before but hasn\'t yet this year — sorted by lifetime value.' },
              { icon: '📈', title: 'Giving Trend Detection', desc: 'Per-donor ↑ ↓ → indicators. Flag donors whose average gift has dropped >20% before it becomes a pattern.' },
            ].map(f => (
              <div key={f.title} className="bg-slate-800 rounded-xl p-5 border border-slate-700">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="text-white font-semibold mb-2">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-center mb-4">Why pay more for less intelligence?</h2>
        <p className="text-slate-400 text-center mb-12">The big platforms charge more and give you a spreadsheet. We give you answers.</p>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-4 px-4 text-slate-400 font-medium">Feature</th>
                <th className="text-center py-4 px-4 text-slate-500 font-medium">Bloomerang</th>
                <th className="text-center py-4 px-4 text-slate-500 font-medium">DonorPerfect</th>
                <th className="text-center py-4 px-4 text-slate-500 font-medium">Little Green Light</th>
                <th className="text-center py-4 px-4 text-indigo-400 font-bold">DonorPulse ✨</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Monthly Price', '$99+/mo', '$99+/mo', '$45/mo', '$19/mo'],
                ['Donor Health Scores', '❌', '❌', '❌', '✅'],
                ['Churn Risk Alerts', '❌', '❌', '❌', '✅'],
                ['LYBUNT Analysis', 'Basic', 'Basic', '❌', '✅ Built-in'],
                ['Revenue at Risk Calc', '❌', '❌', '❌', '✅'],
                ['Retention Benchmarks', '❌', '❌', '❌', '✅'],
                ['Giving Trend Arrows', '❌', '❌', '❌', '✅'],
                ['Donor Management', '✅', '✅', '✅', '✅'],
                ['Campaign Tracking', '✅', '✅', '✅', '✅'],
              ].map(([feature, ...values]) => (
                <tr key={feature} className="border-b border-slate-800 hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-4 text-white text-sm">{feature}</td>
                  {values.map((v, i) => (
                    <td key={i} className={`py-3 px-4 text-center text-sm ${i === 3 ? 'text-indigo-300 font-medium bg-indigo-900/20' : 'text-slate-400'}`}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-slate-800/30 py-20">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-4">Simple, honest pricing</h2>
          <p className="text-slate-400 text-center mb-12">No hidden fees. No per-user charges. Just retention intelligence at a fair price.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                name: 'Free',
                price: '$0',
                period: 'forever',
                features: ['Up to 50 donors', 'Donation tracking', 'Basic health scores', 'Campaign tracking', 'Email support'],
                cta: 'Get Started Free',
                highlight: false,
              },
              {
                name: 'Pro',
                price: '$19',
                period: '/month',
                features: ['Up to 500 donors', 'All intelligence features', 'LYBUNT list', 'Revenue at risk', 'Retention benchmarks', 'Downloadable reports', 'Priority support'],
                cta: 'Start Pro Trial',
                highlight: true,
              },
              {
                name: 'Organization',
                price: '$49',
                period: '/month',
                features: ['Unlimited donors', 'Everything in Pro', 'Campaign management', 'CSV export', 'Multiple campaigns', 'Dedicated support'],
                cta: 'Contact Us',
                highlight: false,
              },
            ].map(plan => (
              <div key={plan.name} className={`rounded-2xl p-6 border ${plan.highlight ? 'border-indigo-500 bg-indigo-900/20 relative' : 'border-slate-700 bg-slate-800'}`}>
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                    MOST POPULAR
                  </div>
                )}
                <h3 className="text-white font-bold text-xl mb-1">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-5">
                  <span className="text-4xl font-bold text-white">{plan.price}</span>
                  <span className="text-slate-400">{plan.period}</span>
                </div>
                <ul className="space-y-2 mb-6">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                      <span className="text-emerald-400">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Link href="/dashboard"
                  className={`block text-center font-semibold py-3 rounded-xl transition-colors ${plan.highlight ? 'bg-indigo-600 hover:bg-indigo-500 text-white' : 'bg-slate-700 hover:bg-slate-600 text-white'}`}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h2 className="text-4xl font-bold mb-4">Your donors deserve better than a spreadsheet.</h2>
        <p className="text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
          Start seeing your donor retention clearly. Free for up to 50 donors — no credit card required.
        </p>
        <Link href="/dashboard"
          className="inline-block bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-10 py-4 rounded-xl text-lg transition-colors">
          Get Started Free Today
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-indigo-400 font-bold">💗 DonorPulse</div>
          <div className="text-slate-500 text-sm">© 2026 DonorPulse · Retention intelligence for nonprofits</div>
          <div className="flex gap-6 text-slate-500 text-sm">
            <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
            <Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
