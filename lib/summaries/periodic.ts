import { differenceInDays, parseISO } from 'date-fns'
import type { CategorizedTransaction } from '@/types'

// Frequency types for periodic payments
export type PaymentFrequency = 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'annual'

// Periodic payment detected from transaction patterns
export interface PeriodicPayment {
  id: string
  merchant: string
  frequency: PaymentFrequency
  averageAmount: number
  monthlyCost: number
  annualCost: number
  occurrences: number
  lastDate: Date
  categoryId: string | null
  subcategoryId: string | null
  confidence: number
  transactionIds: string[]
}

// Frequency definitions with expected intervals in days
const FREQUENCY_DEFINITIONS: Record<PaymentFrequency, { minDays: number; maxDays: number; perYear: number }> = {
  weekly: { minDays: 5, maxDays: 10, perYear: 52 },
  biweekly: { minDays: 11, maxDays: 17, perYear: 26 },
  monthly: { minDays: 25, maxDays: 35, perYear: 12 },
  quarterly: { minDays: 80, maxDays: 100, perYear: 4 },
  annual: { minDays: 350, maxDays: 380, perYear: 1 }
}

// Normalize merchant name by extracting common patterns
function normalizeMerchant(description: string): string {
  // Convert to uppercase and clean up
  let normalized = description.toUpperCase().trim()

  // Remove common transaction prefixes
  normalized = normalized.replace(/^(POS|ACH|DEBIT|CREDIT|PURCHASE|PAYMENT|CHECKCARD|VISA|MASTERCARD|AMEX|DISCOVER)\s+/i, '')

  // Remove date patterns
  normalized = normalized.replace(/\d{1,2}\/\d{1,2}(\/\d{2,4})?/g, '')
  normalized = normalized.replace(/\d{6,}/g, '') // Remove long numbers (transaction IDs)

  // Remove trailing location identifiers
  normalized = normalized.replace(/\s+#\d+.*$/i, '')
  normalized = normalized.replace(/\s+\d{5}.*$/i, '') // ZIP codes and beyond

  // Remove common suffixes
  normalized = normalized.replace(/\s+(COM|INC|LLC|LTD|CORP|CO|WWW|HTTP|HTTPS)\.?$/i, '')

  // Trim and clean extra spaces
  normalized = normalized.replace(/\s+/g, ' ').trim()

  // Take first 30 characters max for grouping
  if (normalized.length > 30) {
    normalized = normalized.substring(0, 30).trim()
  }

  return normalized
}

// Group transactions by normalized merchant
function groupByMerchant(
  transactions: CategorizedTransaction[]
): Record<string, CategorizedTransaction[]> {
  const groups: Record<string, CategorizedTransaction[]> = {}

  for (const tx of transactions) {
    // Only consider expenses (negative amounts)
    if (tx.amount >= 0) continue

    const merchant = normalizeMerchant(tx.description)
    if (merchant.length < 3) continue // Skip too short

    if (!groups[merchant]) {
      groups[merchant] = []
    }
    groups[merchant].push(tx)
  }

  return groups
}

// Calculate intervals between transactions (in days)
function calculateIntervals(transactions: CategorizedTransaction[]): number[] {
  if (transactions.length < 2) return []

  // Sort by date
  const sorted = [...transactions].sort((a, b) => {
    const dateA = a.date instanceof Date ? a.date : parseISO(String(a.date))
    const dateB = b.date instanceof Date ? b.date : parseISO(String(b.date))
    return dateA.getTime() - dateB.getTime()
  })

  const intervals: number[] = []
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1].date instanceof Date
      ? sorted[i - 1].date
      : parseISO(String(sorted[i - 1].date))
    const curr = sorted[i].date instanceof Date
      ? sorted[i].date
      : parseISO(String(sorted[i].date))
    intervals.push(differenceInDays(curr, prev))
  }

  return intervals
}

// Detect frequency from intervals
function detectFrequency(intervals: number[]): { frequency: PaymentFrequency; confidence: number } | null {
  if (intervals.length < 2) return null

  // Calculate average and standard deviation
  const avgInterval = intervals.reduce((sum, i) => sum + i, 0) / intervals.length
  const variance = intervals.reduce((sum, i) => sum + Math.pow(i - avgInterval, 2), 0) / intervals.length
  const stdDev = Math.sqrt(variance)

  // Check each frequency type
  for (const [freq, def] of Object.entries(FREQUENCY_DEFINITIONS) as [PaymentFrequency, typeof FREQUENCY_DEFINITIONS[PaymentFrequency]][]) {
    const expectedAvg = (def.minDays + def.maxDays) / 2
    const tolerance = (def.maxDays - def.minDays) / 2

    // Check if average interval falls within expected range
    if (avgInterval >= def.minDays && avgInterval <= def.maxDays) {
      // Calculate confidence based on consistency (lower std dev = higher confidence)
      const coefficientOfVariation = stdDev / avgInterval
      const consistencyScore = Math.max(0, 1 - coefficientOfVariation)

      // Calculate how close to expected average
      const distanceFromExpected = Math.abs(avgInterval - expectedAvg)
      const proximityScore = 1 - (distanceFromExpected / tolerance)

      // Combined confidence
      const confidence = (consistencyScore * 0.7 + proximityScore * 0.3)

      if (confidence >= 0.5) {
        return { frequency: freq, confidence }
      }
    }
  }

  return null
}

// Analyze a group of transactions for periodic pattern
function analyzePeriodicPattern(
  merchant: string,
  transactions: CategorizedTransaction[]
): PeriodicPayment | null {
  // Need at least 3 occurrences for pattern detection
  if (transactions.length < 3) return null

  const intervals = calculateIntervals(transactions)
  if (intervals.length < 2) return null

  const frequencyResult = detectFrequency(intervals)
  if (!frequencyResult) return null

  const { frequency, confidence } = frequencyResult

  // Check amount consistency (should be similar amounts)
  const amounts = transactions.map(tx => Math.abs(tx.amount))
  const avgAmount = amounts.reduce((sum, a) => sum + a, 0) / amounts.length
  const amountVariance = amounts.reduce((sum, a) => sum + Math.pow(a - avgAmount, 2), 0) / amounts.length
  const amountStdDev = Math.sqrt(amountVariance)
  const amountCoeffVar = amountStdDev / avgAmount

  // If amounts vary too much (>50% coefficient of variation), reduce confidence
  const amountConsistency = amountCoeffVar > 0.5 ? 0.5 : 1
  const adjustedConfidence = confidence * amountConsistency

  if (adjustedConfidence < 0.5) return null

  // Calculate normalized costs
  const perYear = FREQUENCY_DEFINITIONS[frequency].perYear
  const monthlyCost = (avgAmount * perYear) / 12
  const annualCost = avgAmount * perYear

  // Get most recent date
  const sortedByDate = [...transactions].sort((a, b) => {
    const dateA = a.date instanceof Date ? a.date : parseISO(String(a.date))
    const dateB = b.date instanceof Date ? b.date : parseISO(String(b.date))
    return dateB.getTime() - dateA.getTime()
  })
  const lastDate = sortedByDate[0].date instanceof Date
    ? sortedByDate[0].date
    : parseISO(String(sortedByDate[0].date))

  // Get category from most common
  const categoryCount: Record<string, number> = {}
  for (const tx of transactions) {
    const key = tx.categoryId || 'null'
    categoryCount[key] = (categoryCount[key] || 0) + 1
  }
  const mostCommonCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0][0]
  const categoryId = mostCommonCategory === 'null' ? null : mostCommonCategory

  // Get subcategory similarly
  const subcategoryCount: Record<string, number> = {}
  for (const tx of transactions) {
    const key = tx.subcategoryId || 'null'
    subcategoryCount[key] = (subcategoryCount[key] || 0) + 1
  }
  const mostCommonSubcategory = Object.entries(subcategoryCount).sort((a, b) => b[1] - a[1])[0][0]
  const subcategoryId = mostCommonSubcategory === 'null' ? null : mostCommonSubcategory

  return {
    id: crypto.randomUUID(),
    merchant,
    frequency,
    averageAmount: Math.round(avgAmount * 100) / 100,
    monthlyCost: Math.round(monthlyCost * 100) / 100,
    annualCost: Math.round(annualCost * 100) / 100,
    occurrences: transactions.length,
    lastDate,
    categoryId,
    subcategoryId,
    confidence: Math.round(adjustedConfidence * 100) / 100,
    transactionIds: transactions.map(tx => tx.id)
  }
}

// Main function to detect periodic payments
export function detectPeriodicPayments(
  transactions: CategorizedTransaction[],
  minConfidence: number = 0.6
): PeriodicPayment[] {
  const byMerchant = groupByMerchant(transactions)

  const periodicPayments: PeriodicPayment[] = []

  for (const [merchant, txs] of Object.entries(byMerchant)) {
    const payment = analyzePeriodicPattern(merchant, txs)
    if (payment && payment.confidence >= minConfidence) {
      periodicPayments.push(payment)
    }
  }

  // Sort by annual cost (highest first)
  return periodicPayments.sort((a, b) => b.annualCost - a.annualCost)
}

// Calculate total recurring costs
export function calculateRecurringTotals(payments: PeriodicPayment[]): {
  monthlyTotal: number
  annualTotal: number
  paymentCount: number
} {
  return {
    monthlyTotal: Math.round(payments.reduce((sum, p) => sum + p.monthlyCost, 0) * 100) / 100,
    annualTotal: Math.round(payments.reduce((sum, p) => sum + p.annualCost, 0) * 100) / 100,
    paymentCount: payments.length
  }
}

// Get frequency display label
export function getFrequencyLabel(frequency: PaymentFrequency): string {
  switch (frequency) {
    case 'weekly':
      return 'Weekly'
    case 'biweekly':
      return 'Bi-weekly'
    case 'monthly':
      return 'Monthly'
    case 'quarterly':
      return 'Quarterly'
    case 'annual':
      return 'Annual'
    default:
      return frequency
  }
}

// Get frequency badge color
export function getFrequencyColor(frequency: PaymentFrequency): string {
  switch (frequency) {
    case 'weekly':
      return 'bg-purple-100 text-purple-800'
    case 'biweekly':
      return 'bg-indigo-100 text-indigo-800'
    case 'monthly':
      return 'bg-blue-100 text-blue-800'
    case 'quarterly':
      return 'bg-cyan-100 text-cyan-800'
    case 'annual':
      return 'bg-teal-100 text-teal-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}
