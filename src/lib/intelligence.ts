// Donor Intelligence Algorithms

export interface Donation {
  id: string
  amount: number
  date: string
  campaign?: string | null
  method: string
  recurring: boolean
}

export interface DonorHealthResult {
  score: number
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
  churnRisk: 'Low' | 'Medium' | 'High' | 'Critical'
  trend: '↑' | '→' | '↓'
  recencyScore: number
  frequencyScore: number
  monetaryScore: number
  consistencyScore: number
  daysSinceLastGift: number
  totalGiven: number
  giftCount: number
}

export function calculateDonorHealth(donations: Donation[]): DonorHealthResult {
  if (!donations || donations.length === 0) {
    return {
      score: 0, grade: 'F', churnRisk: 'Critical',
      trend: '↓', recencyScore: 0, frequencyScore: 0,
      monetaryScore: 0, consistencyScore: 0,
      daysSinceLastGift: 9999, totalGiven: 0, giftCount: 0
    }
  }

  const sorted = [...donations].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  const lastGift = new Date(sorted[0].date)
  const now = new Date()
  const daysSinceLastGift = Math.floor((now.getTime() - lastGift.getTime()) / (1000 * 60 * 60 * 24))
  const totalGiven = donations.reduce((s, d) => s + Number(d.amount), 0)
  const giftCount = donations.length

  // Recency score (40% weight) — 0-100 based on days since last gift
  let recencyScore = 100
  if (daysSinceLastGift > 365) recencyScore = 0
  else if (daysSinceLastGift > 180) recencyScore = 20
  else if (daysSinceLastGift > 90) recencyScore = 50
  else if (daysSinceLastGift > 60) recencyScore = 70
  else if (daysSinceLastGift > 30) recencyScore = 85
  else recencyScore = 100

  // Frequency score (25% weight) — gifts per year
  const firstGift = new Date(sorted[sorted.length - 1].date)
  const yearSpan = Math.max(1, (now.getTime() - firstGift.getTime()) / (1000 * 60 * 60 * 24 * 365))
  const giftsPerYear = giftCount / yearSpan
  let frequencyScore = 0
  if (giftsPerYear >= 12) frequencyScore = 100
  else if (giftsPerYear >= 6) frequencyScore = 85
  else if (giftsPerYear >= 4) frequencyScore = 70
  else if (giftsPerYear >= 2) frequencyScore = 50
  else if (giftsPerYear >= 1) frequencyScore = 30
  else frequencyScore = 10

  // Monetary trend score (20% weight)
  let monetaryScore = 50
  if (donations.length >= 3) {
    const half = Math.floor(donations.length / 2)
    const recentAvg = sorted.slice(0, half).reduce((s, d) => s + Number(d.amount), 0) / half
    const olderAvg = sorted.slice(half).reduce((s, d) => s + Number(d.amount), 0) / (donations.length - half)
    if (olderAvg > 0) {
      const change = (recentAvg - olderAvg) / olderAvg
      if (change > 0.2) monetaryScore = 100
      else if (change > 0) monetaryScore = 75
      else if (change > -0.2) monetaryScore = 50
      else if (change > -0.5) monetaryScore = 25
      else monetaryScore = 0
    }
  }

  // Consistency score (15% weight) — variance in gift timing
  let consistencyScore = 50
  if (donations.length >= 3) {
    const dates = sorted.map(d => new Date(d.date).getTime())
    const gaps: number[] = []
    for (let i = 0; i < dates.length - 1; i++) {
      gaps.push((dates[i] - dates[i + 1]) / (1000 * 60 * 60 * 24))
    }
    const avgGap = gaps.reduce((s, g) => s + g, 0) / gaps.length
    const variance = gaps.reduce((s, g) => s + Math.pow(g - avgGap, 2), 0) / gaps.length
    const cv = avgGap > 0 ? Math.sqrt(variance) / avgGap : 1
    if (cv < 0.2) consistencyScore = 100
    else if (cv < 0.5) consistencyScore = 75
    else if (cv < 1.0) consistencyScore = 50
    else consistencyScore = 25
  }

  const score = Math.round(
    recencyScore * 0.40 +
    frequencyScore * 0.25 +
    monetaryScore * 0.20 +
    consistencyScore * 0.15
  )

  let grade: DonorHealthResult['grade'] = 'F'
  if (score >= 85) grade = 'A'
  else if (score >= 70) grade = 'B'
  else if (score >= 55) grade = 'C'
  else if (score >= 40) grade = 'D'
  else grade = 'F'

  let churnRisk: DonorHealthResult['churnRisk'] = 'Low'
  if (score < 25 || daysSinceLastGift > 365) churnRisk = 'Critical'
  else if (score < 45 || daysSinceLastGift > 180) churnRisk = 'High'
  else if (score < 65 || daysSinceLastGift > 90) churnRisk = 'Medium'
  else churnRisk = 'Low'

  // Trend detection
  let trend: DonorHealthResult['trend'] = '→'
  if (donations.length >= 3) {
    const half = Math.floor(donations.length / 2)
    const recentAvg = sorted.slice(0, half).reduce((s, d) => s + Number(d.amount), 0) / half
    const olderAvg = sorted.slice(half).reduce((s, d) => s + Number(d.amount), 0) / (donations.length - half)
    if (olderAvg > 0) {
      const change = (recentAvg - olderAvg) / olderAvg
      if (change > 0.1) trend = '↑'
      else if (change < -0.1) trend = '↓'
    }
  }

  return {
    score, grade, churnRisk, trend,
    recencyScore, frequencyScore, monetaryScore, consistencyScore,
    daysSinceLastGift, totalGiven, giftCount
  }
}

export function getGradeColor(grade: string): string {
  switch (grade) {
    case 'A': return 'bg-emerald-500 text-white'
    case 'B': return 'bg-blue-500 text-white'
    case 'C': return 'bg-yellow-500 text-black'
    case 'D': return 'bg-orange-500 text-white'
    case 'F': return 'bg-red-600 text-white'
    default: return 'bg-slate-500 text-white'
  }
}

export function getRiskColor(risk: string): string {
  switch (risk) {
    case 'Low': return 'text-emerald-400'
    case 'Medium': return 'text-yellow-400'
    case 'High': return 'text-orange-400'
    case 'Critical': return 'text-red-400'
    default: return 'text-slate-400'
  }
}

export function calculateRetentionRates(donors: Array<{id: string, first_gift_date: string | null, donations: Donation[]}>) {
  const currentYear = new Date().getFullYear()
  const lastYear = currentYear - 1

  const donorsWithDonations = donors.filter(d => d.donations && d.donations.length > 0)

  // First-time donors from last year
  const firstTimersLastYear = donorsWithDonations.filter(d => {
    const firstGiftYear = d.first_gift_date ? new Date(d.first_gift_date).getFullYear() : null
    return firstGiftYear === lastYear
  })

  // Of those, who also gave this year
  const firstTimersRetained = firstTimersLastYear.filter(d => {
    return d.donations.some(don => new Date(don.date).getFullYear() === currentYear)
  })

  const firstTimeRetentionRate = firstTimersLastYear.length > 0
    ? Math.round((firstTimersRetained.length / firstTimersLastYear.length) * 100)
    : 0

  // Repeat donors (gave in year before last year)
  const repeatDonorsLastYear = donorsWithDonations.filter(d => {
    return d.donations.some(don => new Date(don.date).getFullYear() === lastYear) &&
           d.donations.some(don => new Date(don.date).getFullYear() < lastYear)
  })

  const repeatDonorsRetained = repeatDonorsLastYear.filter(d => {
    return d.donations.some(don => new Date(don.date).getFullYear() === currentYear)
  })

  const repeatRetentionRate = repeatDonorsLastYear.length > 0
    ? Math.round((repeatDonorsRetained.length / repeatDonorsLastYear.length) * 100)
    : 0

  // Overall retention
  const allLastYear = donorsWithDonations.filter(d =>
    d.donations.some(don => new Date(don.date).getFullYear() === lastYear)
  )
  const retainedThisYear = allLastYear.filter(d =>
    d.donations.some(don => new Date(don.date).getFullYear() === currentYear)
  )
  const overallRetentionRate = allLastYear.length > 0
    ? Math.round((retainedThisYear.length / allLastYear.length) * 100)
    : 0

  return {
    firstTimeRetentionRate,
    firstTimersLastYear: firstTimersLastYear.length,
    repeatRetentionRate,
    repeatDonorsLastYear: repeatDonorsLastYear.length,
    overallRetentionRate,
    allLastYear: allLastYear.length,
    nationalBenchmark: 45
  }
}
