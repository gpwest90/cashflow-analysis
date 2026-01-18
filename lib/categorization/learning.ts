import type { Rule, RuleCondition, CategorizedTransaction, Transaction } from '@/types'
import { CategorizationEngine } from './engine'

/**
 * Extracts a clean merchant pattern from a transaction description.
 * This attempts to find the most useful portion of the description
 * for matching similar transactions.
 */
export function extractMerchantPattern(description: string): string {
  // Clean up the description
  let pattern = description.trim().toUpperCase()

  // Remove common prefixes
  const prefixesToRemove = [
    /^(POS|DEBIT|CREDIT|ACH|WIRE|TRANSFER|CHK|CHECK)\s*/i,
    /^(PURCHASE|PAYMENT|WITHDRAWAL)\s*/i,
    /^(CARD\s+\d+|VISA|MASTERCARD|AMEX|DISCOVER)\s*/i,
    /^\d{2}\/\d{2}\s*/i, // Date prefix like "01/15"
  ]

  for (const prefix of prefixesToRemove) {
    pattern = pattern.replace(prefix, '')
  }

  // Remove common suffixes
  const suffixesToRemove = [
    /\s*#\d+$/i, // Reference numbers
    /\s*\d{3,}$/i, // Trailing numbers
    /\s*[A-Z]{2}\s*\d{5}(-\d{4})?$/i, // State + ZIP
    /\s*(US|USA|CANADA|UK)$/i, // Country codes
    /\s*\d{2}\/\d{2}\/\d{2,4}$/i, // Trailing dates
  ]

  for (const suffix of suffixesToRemove) {
    pattern = pattern.replace(suffix, '')
  }

  // Remove extra whitespace
  pattern = pattern.replace(/\s+/g, ' ').trim()

  // If pattern is too short after cleaning, use original (cleaned)
  if (pattern.length < 3) {
    pattern = description.trim().toUpperCase()
  }

  // If pattern is too long, try to extract just the merchant name
  // Many patterns have format: "MERCHANT NAME LOCATION DATE"
  if (pattern.length > 30) {
    const words = pattern.split(' ')
    // Take first few words as likely merchant name
    pattern = words.slice(0, 3).join(' ')
  }

  return pattern
}

/**
 * Generates a rule based on a manually categorized transaction.
 */
export function generateRule(
  transaction: Transaction | CategorizedTransaction,
  categoryId: string,
  subcategoryId?: string
): Omit<Rule, 'id'> {
  const pattern = extractMerchantPattern(transaction.description)

  const condition: RuleCondition = {
    field: 'description',
    operator: 'contains',
    value: pattern,
    caseSensitive: false,
  }

  return {
    name: `Auto: ${pattern}`,
    priority: 50, // Medium priority - can be overridden by user rules
    conditions: [condition],
    categoryId,
    subcategoryId,
    source: 'learned',
    enabled: true,
  }
}

/**
 * Finds transactions that would match a given pattern.
 */
export function findMatchingTransactions(
  transactions: CategorizedTransaction[],
  pattern: string,
  excludeId?: string
): CategorizedTransaction[] {
  const patternUpper = pattern.toUpperCase()

  return transactions.filter(tx => {
    // Exclude the original transaction if specified
    if (excludeId && tx.id === excludeId) {
      return false
    }

    // Check if description contains pattern
    return tx.description.toUpperCase().includes(patternUpper)
  })
}

/**
 * Counts how many transactions would be affected by a rule.
 */
export function countRuleMatches(
  transactions: CategorizedTransaction[],
  rule: Omit<Rule, 'id'>,
  excludeId?: string
): {
  total: number
  uncategorized: number
  wouldChange: number
} {
  const engine = new CategorizationEngine([{ ...rule, id: 'temp-rule' }])

  let total = 0
  let uncategorized = 0
  let wouldChange = 0

  for (const tx of transactions) {
    // Skip the original transaction
    if (excludeId && tx.id === excludeId) {
      continue
    }

    // Check if rule matches this transaction
    const match = engine.testRule({ ...rule, id: 'temp-rule' }, tx)

    if (match) {
      total++

      if (tx.categoryId === null) {
        uncategorized++
      }

      // Would change if uncategorized or has different category (and not manual)
      if (tx.categoryId === null ||
          (!tx.isManualOverride &&
           (tx.categoryId !== rule.categoryId ||
            tx.subcategoryId !== rule.subcategoryId))) {
        wouldChange++
      }
    }
  }

  return { total, uncategorized, wouldChange }
}

/**
 * Applies a rule to transactions, respecting manual overrides.
 * Returns the list of transaction IDs that were updated.
 */
export function applyRuleToTransactions(
  transactions: CategorizedTransaction[],
  rule: Rule,
  excludeId?: string
): {
  updatedIds: string[]
  updatedTransactions: CategorizedTransaction[]
} {
  const engine = new CategorizationEngine([rule])
  const updatedIds: string[] = []

  const updatedTransactions = transactions.map(tx => {
    // Skip the original transaction
    if (excludeId && tx.id === excludeId) {
      return tx
    }

    // Skip manually overridden transactions
    if (tx.isManualOverride) {
      return tx
    }

    // Skip already categorized transactions (to avoid overwriting other rules)
    if (tx.categoryId !== null) {
      return tx
    }

    // Check if rule matches
    const match = engine.testRule(rule, tx)

    if (match) {
      updatedIds.push(tx.id)
      return {
        ...tx,
        categoryId: rule.categoryId,
        subcategoryId: rule.subcategoryId || null,
        matchedRuleId: rule.id,
        isManualOverride: false,
      }
    }

    return tx
  })

  return { updatedIds, updatedTransactions }
}

/**
 * Suggests alternative patterns that might be more specific or generic.
 */
export function suggestAlternativePatterns(description: string): string[] {
  const patterns: string[] = []
  const original = extractMerchantPattern(description)

  // Add the original pattern
  patterns.push(original)

  // Try progressively shorter patterns
  const words = original.split(' ')
  if (words.length > 1) {
    // First word only
    patterns.push(words[0])

    // First two words
    if (words.length > 2) {
      patterns.push(words.slice(0, 2).join(' '))
    }
  }

  // Try to find alphanumeric core (often the actual merchant name)
  const alphanumericMatch = original.match(/^[A-Z]+(\s+[A-Z]+)?/i)
  if (alphanumericMatch && !patterns.includes(alphanumericMatch[0])) {
    patterns.push(alphanumericMatch[0])
  }

  // Remove duplicates and sort by length (shorter = more generic)
  return [...new Set(patterns)]
    .filter(p => p.length >= 3)
    .sort((a, b) => a.length - b.length)
}
