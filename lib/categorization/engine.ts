import type { Transaction, CategorizedTransaction, Rule, RuleCondition, CategoryMatch } from '@/types'

/**
 * CategorizationEngine evaluates rules against transactions to automatically
 * assign categories based on pattern matching.
 */
export class CategorizationEngine {
  private rules: Rule[]

  constructor(rules: Rule[]) {
    // Filter to enabled rules and sort by priority (higher priority first)
    this.rules = rules
      .filter(r => r.enabled)
      .sort((a, b) => b.priority - a.priority)
  }

  /**
   * Categorize a single transaction by evaluating all rules in priority order.
   * Returns the first matching category, or null if no rules match.
   */
  categorize(transaction: Transaction): CategoryMatch | null {
    for (const rule of this.rules) {
      if (this.evaluateRule(rule, transaction)) {
        return {
          categoryId: rule.categoryId,
          subcategoryId: rule.subcategoryId,
          ruleId: rule.id,
          ruleName: rule.name,
        }
      }
    }
    return null
  }

  /**
   * Categorize an array of transactions, returning CategorizedTransaction objects.
   * Preserves manual overrides if present (re-categorizing already categorized transactions).
   */
  categorizeAll(transactions: Transaction[]): CategorizedTransaction[] {
    return transactions.map(tx => {
      const match = this.categorize(tx)
      return {
        ...tx,
        categoryId: match?.categoryId ?? null,
        subcategoryId: match?.subcategoryId ?? null,
        matchedRuleId: match?.ruleId ?? null,
        isManualOverride: false,
      }
    })
  }

  /**
   * Re-categorize transactions, preserving manual overrides.
   * Only updates transactions that are not manually overridden.
   */
  recategorize(transactions: CategorizedTransaction[]): CategorizedTransaction[] {
    return transactions.map(tx => {
      // Preserve manual overrides
      if (tx.isManualOverride) {
        return tx
      }

      const match = this.categorize(tx)
      return {
        ...tx,
        categoryId: match?.categoryId ?? null,
        subcategoryId: match?.subcategoryId ?? null,
        matchedRuleId: match?.ruleId ?? null,
        isManualOverride: false,
      }
    })
  }

  /**
   * Find all transactions that would match a given rule.
   * Useful for previewing rule impact before saving.
   */
  findMatches(rule: Rule, transactions: Transaction[]): Transaction[] {
    return transactions.filter(tx => this.evaluateRule(rule, tx))
  }

  /**
   * Test a single transaction against a specific rule.
   */
  testRule(rule: Rule, transaction: Transaction): boolean {
    return this.evaluateRule(rule, transaction)
  }

  /**
   * Get statistics about categorization results.
   */
  getStats(transactions: CategorizedTransaction[]): CategorizationStats {
    const total = transactions.length
    const categorized = transactions.filter(tx => tx.categoryId !== null).length
    const uncategorized = total - categorized
    const manualOverrides = transactions.filter(tx => tx.isManualOverride).length

    return {
      total,
      categorized,
      uncategorized,
      manualOverrides,
      categorizedPercent: total > 0 ? Math.round((categorized / total) * 100) : 0,
    }
  }

  /**
   * Evaluate a rule against a transaction by checking all conditions.
   * All conditions must match for the rule to apply (AND logic).
   */
  private evaluateRule(rule: Rule, transaction: Transaction): boolean {
    if (rule.conditions.length === 0) {
      return false
    }
    return rule.conditions.every(condition => this.evaluateCondition(condition, transaction))
  }

  /**
   * Evaluate a single condition against a transaction.
   */
  private evaluateCondition(condition: RuleCondition, transaction: Transaction): boolean {
    const { field, operator, value, caseSensitive = false } = condition

    // Get the field value from the transaction
    let fieldValue: string | number
    if (field === 'description') {
      fieldValue = transaction.description
    } else if (field === 'amount') {
      fieldValue = transaction.amount
    } else {
      return false
    }

    // For string comparisons
    if (typeof fieldValue === 'string') {
      const source = caseSensitive ? fieldValue : fieldValue.toUpperCase()
      const target = caseSensitive ? value : value.toUpperCase()

      switch (operator) {
        case 'contains':
          return source.includes(target)
        case 'starts_with':
          return source.startsWith(target)
        case 'equals':
          return source === target
        case 'gt':
        case 'lt':
          // These operators don't make sense for strings
          return false
        default:
          return false
      }
    }

    // For numeric comparisons (amount field)
    if (typeof fieldValue === 'number') {
      const numericValue = parseFloat(value)
      if (isNaN(numericValue)) {
        return false
      }

      switch (operator) {
        case 'equals':
          return fieldValue === numericValue
        case 'gt':
          return fieldValue > numericValue
        case 'lt':
          return fieldValue < numericValue
        case 'contains':
        case 'starts_with':
          // These operators don't make sense for numbers, but we can convert to string
          const strValue = String(fieldValue)
          const strTarget = caseSensitive ? value : value.toUpperCase()
          const strSource = caseSensitive ? strValue : strValue.toUpperCase()
          return operator === 'contains' ? strSource.includes(strTarget) : strSource.startsWith(strTarget)
        default:
          return false
      }
    }

    return false
  }
}

/**
 * Categorization statistics
 */
export interface CategorizationStats {
  total: number
  categorized: number
  uncategorized: number
  manualOverrides: number
  categorizedPercent: number
}

/**
 * Create a new CategorizationEngine with the given rules.
 * This is a convenience function for common use cases.
 */
export function createEngine(rules: Rule[]): CategorizationEngine {
  return new CategorizationEngine(rules)
}

/**
 * Categorize transactions using the provided rules.
 * Convenience function for one-off categorization.
 */
export function categorizeTransactions(
  transactions: Transaction[],
  rules: Rule[]
): CategorizedTransaction[] {
  const engine = new CategorizationEngine(rules)
  return engine.categorizeAll(transactions)
}
